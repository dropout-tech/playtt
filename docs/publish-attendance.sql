begin;
create extension if not exists pg_cron;
create table public.playtt_monthly (
  singleton boolean primary key default true check (singleton),
  month date not null,
  visits integer not null,
  learners integer not null,
  lessons integer not null,
  cumulative integer not null
);
alter table public.playtt_monthly enable row level security;
revoke all on public.playtt_monthly from public, anon, authenticated;
grant select on public.playtt_monthly to anon, authenticated;
create policy read_totals on public.playtt_monthly for select to anon, authenticated using (true);
create schema if not exists playtt_reporting;
revoke all on schema playtt_reporting from public, anon, authenticated;
create function playtt_reporting.refresh_monthly() returns void language sql
security invoker set search_path = pg_catalog, public as $body$
with period as (
  select date_trunc('month', now() at time zone 'Asia/Taipei')::date as cutoff
), visits as (
  select distinct s.id as lesson, coalesce(u.merged_into_student_id,u.id) as learner,
    (s.start_time at time zone 'Asia/Taipei')::date as day
  from public.attendance a
  join public.sessions s on s.id=a.session_id
  join public.students u on u.id=a.student_id
  join public.branches b on b.id=s.branch_id
  where b.name in ('蘆洲店','林口店') and a.status='PRESENT' and s.status='COMPLETED'
    and u.is_walk_in is not true and u.name !~* '測試|test|示範'
    and s.start_time < ((select cutoff from period)::timestamp at time zone 'Asia/Taipei')
)
insert into public.playtt_monthly(month, visits, learners, lessons, cumulative)
select (cutoff - interval '1 month')::date, count(*), count(distinct learner),
       count(distinct lesson), (select count(distinct learner) from visits)
from period cross join visits where day >= cutoff - interval '1 month'
group by cutoff having count(distinct learner)>0
on conflict(singleton) do update set month=excluded.month, visits=excluded.visits,
learners=excluded.learners, lessons=excluded.lessons, cumulative=excluded.cumulative;
$body$;
revoke execute on function playtt_reporting.refresh_monthly() from public, anon, authenticated;
select playtt_reporting.refresh_monthly();
-- 01:15 Taipei daily. Reconcile late attendance corrections for the previous month.
select cron.schedule('playtt-previous-month','15 17 * * *','select playtt_reporting.refresh_monthly()');
commit;
select 'LPDATA '||row_to_json(t)::text from public.playtt_monthly t;
