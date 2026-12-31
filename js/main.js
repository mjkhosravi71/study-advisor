/* ================= راه‌اندازی برنامه ================= */
(function () {
  'use strict';
  const SA = window.SA;

  SA.load();
  SA.applyTheme();

  const hashTab = (location.hash || '').replace('#', '');
  SA.currentTab = SA.views[hashTab] ? hashTab : 'today';

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => SA.go(btn.dataset.tab));
  });

  SA.go(SA.currentTab);

  // ثبت Service Worker برای اجرای آفلاین و نصب PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  // دکمه‌های عمومی: داده نمونه از حالت خالی، و فوتر سازنده
  function loadSampleFromEmpty() {
    const st = SA.state;
    const hasData = !!(st.classes.length || st.budgets.length || st.backlog.length || st.exams.length ||
      Object.keys(st.studyLog || {}).length || Object.keys(st.health || {}).length || st.plan);
    const run = () => {
      SA.loadSample();
      SA.drafts = {};
      SA.toast('داده نمونه بارگذاری شد. همه بخش‌ها را ببین!');
      SA.go('today');
    };
    if (hasData) SA.confirm('بارگذاری داده نمونه', 'داده‌های فعلی با داده نمونه جایگزین می‌شوند. ادامه می‌دهی؟', run, 'بارگذاری');
    else run();
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'load-sample-empty') {
      loadSampleFromEmpty();
    } else if (btn.dataset.action === 'goto-creator') {
      SA.go('advisor');
      const el = document.getElementById('creatorCard');
      if (el) el.scrollIntoView({ block: 'center' });
    }
  });

  // اگر روز عوض شد (مثلاً برنامه در پس‌زمینه باز مانده) داشبورد به‌روز شود
  let lastDay = SA.todayYmd();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const now = SA.todayYmd();
    if (now !== lastDay) {
      lastDay = now;
      if (SA.currentTab === 'today') SA.go('today');
    }
  });
})();
