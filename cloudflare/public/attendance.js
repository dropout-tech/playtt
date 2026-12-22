// Only the public monthly snapshot is needed. Keep dated HTML if the network is unavailable.
(async function showAttendance() {
  const section = document.getElementById('attendance');
  if (!section) return;
  const project = 'https://unvkflwetubqngqwplqg.supabase.co';
  const endpoint = project + '/rest/v1/playtt_monthly?select=month,visits,learners,lessons,cumulative';
  const publishableKey = 'sb_publishable_kNp_CnHHbDtVPHcvWvr-lQ_ag-ybr5U';
  const format = new Intl.NumberFormat('zh-TW');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey },
      credentials: 'omit', signal: controller.signal, cache: 'no-store'
    });
    if (!response.ok) return;
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length !== 1) return;
    const { month, visits, learners, lessons, cumulative } = rows[0];
    if (!/^20\d{2}-(0[1-9]|1[0-2])-01$/.test(month) || month < section.dataset.month) return;
    const current = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 7);
    if (month.slice(0, 7) >= current) return;
    const counts = [visits, learners, lessons, cumulative];
    if (!counts.every(n => Number.isSafeInteger(n) && n > 0) ||
        learners > visits || lessons > visits || cumulative < learners) return;
    const label = month.slice(0, 4) + ' 年 ' + Number(month.slice(5, 7)) + ' 月';
    const figures = section.querySelectorAll('dd strong');
    const title = section.querySelector('h2');
    const summary = section.querySelector('.lp-shell > p');
    if (!title || !summary || figures.length !== 3) return;
    title.textContent = label + '｜蘆洲、林口上課紀錄';
    figures.forEach((node, i) => { node.textContent = format.format(counts[i]); });
    summary.textContent = '自 2025 年 11 月有點名紀錄起，至 ' + label + '底，共有 ' + format.format(cumulative) + ' 位學員上過課。';
    section.dataset.month = month;
  } catch {
    // The static snapshot retains its original reporting date.
  } finally {
    clearTimeout(timer);
  }
})();
