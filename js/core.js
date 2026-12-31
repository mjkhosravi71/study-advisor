/* ================= هسته: وضعیت، ذخیره‌سازی، ابزارها ================= */
(function () {
  'use strict';
  const SA = (window.SA = window.SA || {});
  SA.views = {};
  SA.drafts = {};

  SA.KEY = 'smartStudyAdvisor.v1';

  /* ---------- دروس پیش‌فرض ---------- */
  SA.DEFAULT_SUBJECTS = [
    { id: 'math', name: 'ریاضی', active: true, core: true, heavy: true },
    { id: 'farsi', name: 'فارسی', active: true, core: true, heavy: false },
    { id: 'science', name: 'علوم', active: true, core: true, heavy: true },
    { id: 'social', name: 'مطالعات اجتماعی', active: true, core: true, heavy: false },
    { id: 'gifts', name: 'هدیه‌های آسمان', active: true, core: true, heavy: false },
    { id: 'quran', name: 'قرآن', active: true, core: true, heavy: false },
    { id: 'arabic', name: 'عربی', active: true, core: true, heavy: false },
    { id: 'analytical', name: 'استعداد تحلیلی', active: false, core: false, heavy: true },
    { id: 'english', name: 'زبان انگلیسی', active: false, core: false, heavy: false }
  ];

  SA.DAY_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  SA.DAY_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  SA.TYPE_LABEL = {
    study: 'مطالعه آموزشی',
    test: 'تست‌زنی زمان‌دار',
    review: 'مرور فاصله‌ای',
    backlog: 'جبران عقب‌افتادگی',
    analysis: 'تحلیل آزمون',
    class: 'کلاس ثابت'
  };
  SA.TYPE_BADGE = {
    study: 'badge-blue',
    test: 'badge-teal',
    review: 'badge-violet',
    backlog: 'badge-amber',
    analysis: 'badge-rose',
    class: 'badge-muted'
  };
  SA.PRIORITY_LABEL = { high: 'بالا', medium: 'متوسط', low: 'کم' };
  SA.PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

  /* ---------- تاریخ ---------- */
  SA.ymd = function (d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  SA.parseYmd = function (s) {
    const p = String(s || '').split('-').map(Number);
    if (p.length !== 3 || !p[0]) return new Date();
    return new Date(p[0], p[1] - 1, p[2]);
  };
  SA.addDays = function (d, n) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + n);
    return x;
  };
  SA.todayYmd = function () { return SA.ymd(new Date()); };
  /** شنبه = 0 ... جمعه = 6 */
  SA.weekdayIndex = function (d) { return (d.getDay() + 1) % 7; };
  SA.weekStart = function (d) { return SA.addDays(d, -SA.weekdayIndex(d)); };
  SA.daysBetween = function (aYmd, bYmd) {
    const a = SA.parseYmd(aYmd), b = SA.parseYmd(bYmd);
    return Math.round((b - a) / 86400000);
  };

  /* ---------- اعداد و متن ---------- */
  const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  SA.fa = function (v) {
    return String(v).replace(/\d/g, (d) => FA_DIGITS[+d]);
  };
  SA.faNum = function (v, dec) {
    if (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) return '—';
    const n = Number(v);
    let s;
    if (dec !== undefined) s = n.toFixed(dec);
    else s = String(Math.round(n * 10) / 10);
    s = s.replace('.', '٫');
    return SA.fa(s);
  };
  SA.minToTime = function (min) {
    min = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(min / 60), m = min % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  SA.timeToMin = function (t) {
    const p = String(t || '').split(':').map(Number);
    if (p.length < 2 || Number.isNaN(p[0]) || Number.isNaN(p[1])) return NaN;
    return p[0] * 60 + p[1];
  };
  SA.faTime = function (t) {
    if (!t) return '—';
    const p = String(t).split(':');
    return SA.fa(p[0] + ':' + p[1]);
  };
  SA.faRange = function (start, end) {
    return SA.fa(SA.minToTime(start) + '–' + SA.minToTime(end));
  };
  SA.faDate = function (ymd, opts) {
    try {
      return new Intl.DateTimeFormat('fa-IR', opts || { month: 'long', day: 'numeric' }).format(SA.parseYmd(ymd));
    } catch (e) { return ymd; }
  };
  SA.faDateFull = function (ymd) {
    try {
      return new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(SA.parseYmd(ymd));
    } catch (e) { return ymd; }
  };
  SA.faDateShort = function (ymd) {
    try {
      return new Intl.DateTimeFormat('fa-IR', { month: 'numeric', day: 'numeric' }).format(SA.parseYmd(ymd));
    } catch (e) { return ymd; }
  };
  /** تاریخ شمسی کامل (سال/ماه/روز) برای نمایش زیر فیلد تاریخ میلادی */
  SA.faDateJalali = function (ymd) {
    const d = SA.parseYmd(ymd);
    if (Number.isNaN(d.getTime())) return '—';
    if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) return ymd;
    try {
      return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
    } catch (e) {
      try {
        return new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', year: 'numeric', month: 'long', day: 'numeric' }).format(d);
      } catch (e2) { return ymd; }
    }
  };
  SA.esc = function (s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  SA.uid = function (p) {
    return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };
  SA.round5 = function (n) { return Math.max(5, Math.round(n / 5) * 5); };
  /** تبدیل ورودی به عدد؛ ارقام فارسی/عربی را هم می‌پذیرد */
  SA.toNum = function (v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    const s = String(v === null || v === undefined ? '' : v)
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/٫/g, '.').replace(/٬/g, '').trim();
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  };
  SA.clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  SA.sum = function (arr, fn) { return arr.reduce((s, x) => s + (fn ? fn(x) : x), 0); };

  /* ---------- وضعیت پیش‌فرض ---------- */
  SA.defaultState = function () {
    const st = {
      version: 1,
      installedAt: new Date().toISOString(),
      settings: {
        examName: 'آزمون ورودی',
        examDate: SA.ymd(SA.addDays(new Date(), 120)),
        theme: 'dark',
        pomodoro: '45-10',
        subjects: JSON.parse(JSON.stringify(SA.DEFAULT_SUBJECTS))
      },
      flags: { noClasses: false, noBacklog: false },
      health: {},
      studyLog: {},
      classes: [],
      budgets: [],
      backlog: [],
      exams: [],
      plan: null,
      reviewQueue: [],
      sample: false
    };
    return st;
  };

  SA.state = null;

  SA.normalize = function (raw) {
    const def = SA.defaultState();
    if (!raw || typeof raw !== 'object') return def;
    const st = Object.assign({}, def, raw);
    st.settings = Object.assign({}, def.settings, raw.settings || {});
    if (!Array.isArray(st.settings.subjects) || !st.settings.subjects.length) st.settings.subjects = def.settings.subjects;
    st.flags = Object.assign({}, def.flags, raw.flags || {});
    ['health', 'studyLog'].forEach((k) => { if (!st[k] || typeof st[k] !== 'object') st[k] = {}; });
    ['classes', 'budgets', 'backlog', 'exams', 'reviewQueue'].forEach((k) => { if (!Array.isArray(st[k])) st[k] = []; });
    if (st.plan && !Array.isArray(st.plan.boxes)) st.plan = null;
    if (!['dark', 'light'].includes(st.settings.theme)) st.settings.theme = 'dark';
    if (!['45-10', '50-15', '75-15'].includes(st.settings.pomodoro)) st.settings.pomodoro = '45-10';
    return st;
  };

  SA.load = function () {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SA.KEY) || 'null'); } catch (e) { raw = null; }
    SA.state = SA.normalize(raw);
    return SA.state;
  };

  let saveTimer = null;
  SA.save = function (immediate) {
    const write = () => {
      try { localStorage.setItem(SA.KEY, JSON.stringify(SA.state)); }
      catch (e) { SA.toast('ذخیره‌سازی ناموفق بود؛ حافظه مرورگر پر است.', 'error'); }
    };
    if (immediate) { clearTimeout(saveTimer); write(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(write, 120);
  };

  SA.applyTheme = function () {
    document.documentElement.setAttribute('data-theme', SA.state.settings.theme === 'light' ? 'light' : 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', SA.state.settings.theme === 'light' ? '#eef4f6' : '#081621');
  };

  /* ---------- دسترسی‌های کمکی ---------- */
  SA.subject = function (id) {
    return SA.state.settings.subjects.find((s) => s.id === id) || { id: id, name: id || 'عمومی', heavy: false, active: true };
  };
  SA.subjectName = function (id) { return id ? SA.subject(id).name : 'عمومی'; };
  SA.activeSubjects = function () { return SA.state.settings.subjects.filter((s) => s.active); };
  SA.activeSubjectIds = function () { return SA.activeSubjects().map((s) => s.id); };

  SA.getHealth = function (date) {
    const h = SA.state.health[date] || {};
    return {
      sleep: h.sleep === undefined || h.sleep === null || h.sleep === '' ? null : Number(h.sleep),
      water: h.water === undefined ? 0 : Number(h.water),
      move: !!h.move,
      energy: h.energy ? Number(h.energy) : null
    };
  };
  SA.setHealth = function (date, patch) {
    const cur = Object.assign({}, SA.state.health[date] || {}, patch);
    SA.state.health[date] = cur;
    SA.save();
  };
  SA.getLog = function (date) {
    const l = SA.state.studyLog[date] || {};
    return { minutes: Number(l.minutes) || 0, tests: Number(l.tests) || 0 };
  };
  SA.setLog = function (date, patch) {
    const cur = Object.assign({}, SA.state.studyLog[date] || {}, patch);
    cur.minutes = Math.max(0, Math.round(Number(cur.minutes) || 0));
    cur.tests = Math.max(0, Math.round(Number(cur.tests) || 0));
    SA.state.studyLog[date] = cur;
    SA.save();
  };
  SA.addLog = function (date, addMin, addTests) {
    const cur = SA.getLog(date);
    SA.setLog(date, { minutes: cur.minutes + (addMin || 0), tests: cur.tests + (addTests || 0) });
  };

  /* ---------- درصد آزمون ---------- */
  SA.sectionPercent = function (sec, negative) {
    const c = SA.toNum(sec.correct), w = SA.toNum(sec.wrong), b = SA.toNum(sec.blank);
    const t = SA.toNum(sec.total) > 0 ? SA.toNum(sec.total) : c + w + b;
    if (!t) return 0;
    if (negative) return ((c * 3 - w) / (t * 3)) * 100;
    return (c / t) * 100;
  };
  SA.examPercent = function (exam) {
    const neg = !!exam.negative;
    let c = 0, w = 0, t = 0;
    (exam.sections || []).forEach((s) => {
      const sc = SA.toNum(s.correct), sw = SA.toNum(s.wrong), sb = SA.toNum(s.blank);
      const st = SA.toNum(s.total) > 0 ? SA.toNum(s.total) : sc + sw + sb;
      t += st;
      c += sc;
      w += sw;
    });
    if (!t) return 0;
    return neg ? ((c * 3 - w) / (t * 3)) * 100 : (c / t) * 100;
  };
  SA.pctClass = function (p) {
    if (p >= 70) return 'pct-good';
    if (p >= 45) return 'pct-mid';
    return 'pct-bad';
  };

  /* ---------- باکس‌های برنامه ---------- */
  SA.todayBoxes = function (dateYmd) {
    const plan = SA.state.plan;
    if (!plan) return [];
    const wd = SA.weekdayIndex(SA.parseYmd(dateYmd));
    const ws = SA.ymd(SA.weekStart(SA.parseYmd(plan.weekStart || dateYmd)));
    const we = SA.ymd(SA.addDays(SA.parseYmd(ws), 6));
    if (dateYmd < ws || dateYmd > we) return [];
    return plan.boxes.filter((b) => b.day === wd || b.date === dateYmd).sort((a, b) => a.start - b.start);
  };
  SA.isHeavyBox = function (b) {
    if (!['study', 'test'].includes(b.type)) return false;
    const s = SA.subject(b.subject);
    return !!(s && s.heavy);
  };
  SA.toggleBox = function (boxId, done) {
    const plan = SA.state.plan;
    if (!plan) return null;
    const box = plan.boxes.find((b) => b.id === boxId);
    if (!box) return null;
    const was = !!box.done;
    box.done = done;
    box.doneAt = done ? new Date().toISOString() : null;
    // دقیقاً همان تعدادی که اضافه شده (و در همان تاریخ) کم می‌شود، حتی اگر باکس بعداً ویرایش شود
    if (done && !was && box.type === 'test' && box.tests > 0) {
      box.logged = { date: box.date || SA.todayYmd(), tests: box.tests };
      SA.addLog(box.logged.date, 0, box.logged.tests);
    } else if (!done && was) {
      const l = box.logged || (box.type === 'test' && box.tests > 0 ? { date: box.date || SA.todayYmd(), tests: box.tests } : null);
      if (l) SA.addLog(l.date, 0, -l.tests);
      delete box.logged;
    }
    SA.save();
    return box;
  };

  /* ---------- مودال ---------- */
  SA.openModal = function (opts) {
    const root = document.getElementById('modalRoot');
    const sheet = document.createElement('div');
    sheet.className = 'modal-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML = `
      <div class="modal-head">
        <h3>${SA.esc(opts.title || '')}</h3>
        <button type="button" class="btn btn-ghost btn-icon" data-modal-close aria-label="بستن">✕</button>
      </div>
      <form class="modal-body" novalidate>
        ${opts.body || ''}
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-modal-close>${SA.esc(opts.cancelLabel || 'انصراف')}</button>
          <button type="submit" class="btn btn-primary">${SA.esc(opts.submitLabel || 'ذخیره')}</button>
        </div>
      </form>`;
    root.innerHTML = '';
    root.appendChild(sheet);
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    const close = () => {
      root.classList.remove('open');
      root.setAttribute('aria-hidden', 'true');
      root.innerHTML = '';
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    root.onclick = (e) => { if (e.target === root) close(); };
    sheet.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', close));
    const form = sheet.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (opts.onSubmit) {
        const res = opts.onSubmit(form, close);
        if (res !== false) close();
      } else close();
    });
    const first = sheet.querySelector('input:not([type=hidden]), select, textarea');
    if (first) setTimeout(() => { try { first.focus(); } catch (e) {} }, 60);
  };

  SA.confirm = function (title, message, onYes, yesLabel) {
    SA.openModal({
      title: title,
      body: `<p class="section-hint">${message}</p>`,
      submitLabel: yesLabel || 'تأیید',
      onSubmit: () => { onYes(); }
    });
  };

  /* ---------- توست ---------- */
  SA.toast = function (msg, type) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' error' : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2400);
    setTimeout(() => el.remove(), 2800);
  };

  /* ---------- رندر ---------- */
  SA.render = function () {
    SA.applyTheme();
    const view = document.getElementById('view');
    const tab = SA.currentTab || 'today';
    document.querySelectorAll('.nav-btn').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const renderer = SA.views[tab];
    if (!renderer) return;
    view.innerHTML = `<div class="tab-panel" data-tab="${tab}">${renderer.render()}</div>`;
    if (renderer.after) renderer.after(view.firstElementChild);
    SA.renderHeader();
  };
  SA.go = function (tab, opts) {
    if (!SA.views[tab]) tab = 'today';
    SA.currentTab = tab;
    if (opts && opts.draft) SA.drafts = Object.assign(SA.drafts, opts.draft);
    try { history.replaceState(null, '', '#' + tab); } catch (e) {}
    SA.render();
    window.scrollTo(0, 0);
  };
  SA.renderHeader = function () {
    const chip = document.getElementById('countdownChip');
    const sub = document.getElementById('headerSub');
    const st = SA.state;
    const days = SA.daysBetween(SA.todayYmd(), st.settings.examDate);
    if (sub) {
      const h = SA.getHealth(SA.todayYmd());
      sub.textContent = h.sleep === null ? 'همراه آفلاین مطالعه' : `خواب دیشب: ${SA.faNum(h.sleep, 1)} ساعت`;
    }
    if (chip) {
      if (days > 0) chip.textContent = `${SA.fa(days)} روز تا آزمون`;
      else if (days === 0) chip.textContent = 'امروز روز آزمون است';
      else chip.textContent = `${SA.fa(Math.abs(days))} روز از آزمون گذشته`;
      chip.onclick = () => SA.go('advisor');
    }
  };
})();
