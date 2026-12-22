-- Run in the Let’s Play SQL editor. Only completed months are included.
WITH visits AS (
  SELECT DISTINCT s.id AS lesson, coalesce(u.merged_into_student_id, u.id) AS learner,
    date_trunc('month', s.start_time AT TIME ZONE 'Asia/Taipei')::date AS month
  FROM attendance a
  JOIN sessions s ON s.id = a.session_id
  JOIN students u ON u.id = a.student_id
  JOIN branches b ON b.id = s.branch_id
  WHERE b.name IN ('蘆洲店','林口店')
    AND a.status = 'PRESENT' AND s.status = 'COMPLETED'
    AND u.is_walk_in IS NOT TRUE AND u.name !~* '測試|test|示範'
    AND s.start_time AT TIME ZONE 'Asia/Taipei' < date_trunc('month', now() AT TIME ZONE 'Asia/Taipei')
)
SELECT month, count(*) AS visits, count(DISTINCT learner) AS learners,
       count(DISTINCT lesson) AS lessons
FROM visits GROUP BY ROLLUP(month) ORDER BY month DESC NULLS FIRST;
