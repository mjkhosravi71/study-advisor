/* ================= تب ۱: داشبورد امروز ================= */
(function () {
  'use strict';
  const SA = window.SA;

  const POMO_MODES = {
    '45-10': { focus: 45, brk: 10, label: '۴۵ / ۱۰' },
    '50-15': { focus: 50, brk: 15, label: '۵۰ / ۱۵' },
    '75-15': { focus: 75, brk: 15, label: '۷۵ / ۱۵' }
  };

  const TIPS = [
    'بازیابی فعال: بعد از هر مطالعه، کتاب را ببند و آنچه یاد گرفتی را از حفظ بنویس. این کار حافظه را قوی‌تر از دوباره‌خوانی تثبیت می‌کند.',
    'مرور فاصله‌دار: مرور در روزهای ۱، ۳، ۷ و ۳۰ بعد از یادگیری، فراموشی را به‌طور محسوس کم می‌کند.',
    'تست‌زنی فعال: پاسخ دادن به سؤال بیشتر از خواندن دوباره، یادگیری را در حافظه بلندمدت می‌نشاند.',
    'خواب شبانه: مغز در خواب آنچه آموختی را تثبیت می‌کند. خواب کمتر از ۶٫۵ ساعت تمرکز روز بعد را پایین می‌آورد.',
    'جلسه‌های ۴۵ تا ۵۰ دقیقه‌ای با استراحت کوتاه، از چند ساعت مطالعه پیوسته بازدهی بیشتری دارند.',
    'کم‌آبی خفیف هم دقت و سرعت واکنش را کم می‌کند. در طول مطالعه آب کافی بنوش.',
    'قبل از تست زمان‌دار، ۱۰ دقیقه مرور سریع فرمول‌ها و نکات، خطاهای بی‌دقتی را کم می‌کند.',
    'بعد از هر آزمون، ۳۰ تا ۶۰ دقیقه تحلیل خطاها بیشتر از خود آزمون یاد می‌دهد.'
  ];

  const pomo = (SA.pomodoro = {
    mode: null, phase: 'focus', remaining: 0, running: false, endAt: 0, timer: null
  });

  function modeCfg() { return POMO_MODES[pomo.mode] || POMO_MODES['45-10']; }
  function phaseSeconds(phase) {
    const c = modeCfg();
    return (phase === 'break' ? c.brk : c.focus) * 60;
  }
  function resetPomo(keepMode) {
    if (!keepMode) pomo.mode = SA.state.settings.pomodoro;
    pomo.phase = 'focus';
    pomo.remaining = phaseSeconds('focus');
    pomo.running = false;
    pomo.endAt = 0;
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = null; }
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.ceil(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return SA.fa(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }
  function updatePomoUI() {
    const clock = document.getElementById('pomoClock');
    if (!clock) return;
    clock.textContent = fmtClock(pomo.remaining);
    const phaseEl = document.getElementById('pomoPhase');
    if (phaseEl) {
      const c = modeCfg();
      if (pomo.phase === 'focus') {
        phaseEl.className = 'pomo-phase focus';
        phaseEl.textContent = pomo.running ? `در حال تمرکز — ${SA.fa(c.focus)} دقیقه` : `آماده شروع — ${SA.fa(c.focus)} دقیقه تمرکز`;
      } else {
        phaseEl.className = 'pomo-phase break';
        phaseEl.textContent = pomo.running ? `استراحت — ${SA.fa(c.brk)} دقیقه` : `وقت استراحت — ${SA.fa(c.brk)} دقیقه`;
      }
    }
    const btn = document.getElementById('pomoStartBtn');
    if (btn) btn.textContent = pomo.running ? 'توقف' : (pomo.remaining < phaseSeconds(pomo.phase) ? 'ادامه' : 'شروع');
    document.querySelectorAll('[data-action="pomo-mode"]').forEach((b) => b.classList.toggle('active', b.dataset.mode === pomo.mode));
    const logEl = document.getElementById('todayMinutes');
    if (logEl && document.activeElement !== logEl) logEl.value = SA.getLog(SA.todayYmd()).minutes;
  }
  function updateLogUI() {
    const log = SA.getLog(SA.todayYmd());
    const m = document.getElementById('todayMinutes');
    const t = document.getElementById('todayTests');
    if (m && document.activeElement !== m) m.value = log.minutes;
    if (t && document.activeElement !== t) t.value = log.tests;
    const sum = document.getElementById('todaySummary');
    if (sum) sum.textContent = `${SA.fa(log.minutes)} دقیقه، ${SA.fa(log.tests)} تست`;
  }
  function startTimer() {
    if (pomo.running) return;
    pomo.running = true;
    pomo.endAt = Date.now() + pomo.remaining * 1000;
    if (pomo.timer) clearInterval(pomo.timer);
    pomo.timer = setInterval(tick, 250);
    updatePomoUI();
  }
  function pauseTimer() {
    pomo.running = false;
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = null; }
    pomo.remaining = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000));
    updatePomoUI();
  }
  function tick() {
    pomo.remaining = (pomo.endAt - Date.now()) / 1000;
    if (pomo.remaining <= 0) {
      completePhase();
      return;
    }
    updatePomoUI();
  }
  function completePhase() {
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = null; }
    pomo.running = false;
    const c = modeCfg();
    if (pomo.phase === 'focus') {
      SA.addLog(SA.todayYmd(), c.focus, 0);
      SA.toast(`آفرین! ${SA.fa(c.focus)} دقیقه مطالعه ثبت شد. وقت استراحت است.`);
      pomo.phase = 'break';
      pomo.remaining = c.brk * 60;
    } else {
      SA.toast('استراحت تمام شد. برای جلسه بعدی آماده‌ای.');
      pomo.phase = 'focus';
      pomo.remaining = c.focus * 60;
    }
    updatePomoUI();
    updateLogUI();
    SA.renderHeader();
  }
  function skipPhase() {
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = null; }
    pomo.running = false;
    pomo.phase = pomo.phase === 'focus' ? 'break' : 'focus';
    pomo.remaining = phaseSeconds(pomo.phase);
    updatePomoUI();
  }

  function shiftHeavyToEvening(today) {
    const boxes = SA.todayBoxes(today).filter((b) => !b.done);
    const heavies = boxes.filter((b) => SA.isHeavyBox(b)).sort((a, b) => a.start - b.start);
    const lights = boxes.filter((b) => !SA.isHeavyBox(b)).sort((a, b) => a.start - b.start);
    if (!heavies.length) { SA.toast('امروز باکس سنگینی برای جابه‌جایی نیست.'); return; }
    if (!lights.length) { SA.toast('همه باکس‌های امروز سنگین هستند؛ فقط زمان استراحت را بیشتر کن.', 'error'); return; }
    const slots = boxes.map((b) => ({ start: b.start, end: b.end })).sort((a, b) => a.start - b.start);
    const order = lights.concat(heavies);
    order.forEach((b, i) => { b.start = slots[i].start; b.end = slots[i].end; });
    SA.save(true);
    SA.toast('باکس‌های سنگین به ساعت‌های پایانی روز منتقل شدند.');
    SA.render();
  }

  function boxRowHTML(b, sleepLow) {
    const sName = SA.subjectName(b.subject);
    const heavy = SA.isHeavyBox(b);
    const notes = [];
    if (sleepLow && heavy && !b.done) notes.push('پیشنهاد: این باکس سنگین را به ساعت پرانرژی (عصر) منتقل کن.');
    if (b.forced) notes.push('ظرفیت آزاد کافی نبود؛ زمان این باکس را دستی تنظیم کن.');
    return `
      <div class="box-item type-${b.type} ${b.done ? 'done' : ''}">
        <label class="box-check" aria-label="تیک زدن ${SA.esc(b.title)}">
          <input type="checkbox" data-action="toggle-box" data-id="${b.id}" ${b.done ? 'checked' : ''}>
        </label>
        <div class="box-body">
          <div class="box-title">
            <span>${SA.esc(b.title)}</span>
            ${b.subject ? `<span class="badge badge-muted">${SA.esc(sName)}</span>` : ''}
          </div>
          <div class="box-meta">
            <span class="box-time">${SA.faRange(b.start, b.end)}</span>
            <span>${SA.fa(b.duration)} دقیقه</span>
            ${b.type === 'test' && b.tests ? `<span>هدف: ${SA.fa(b.tests)} تست</span>` : ''}
            ${heavy ? '<span class="badge badge-amber">درس سنگین</span>' : ''}
          </div>
          ${b.topic ? `<div class="box-topic">${SA.esc(b.topic)}</div>` : ''}
          ${notes.map((n) => `<div class="box-note">${SA.esc(n)}</div>`).join('')}
        </div>
      </div>`;
  }

  SA.views.today = {
    render() {
      if (!pomo.mode) resetPomo(false);
      const today = SA.todayYmd();
      const now = new Date();
      const wd = SA.weekdayIndex(now);
      const h = SA.getHealth(today);
      const log = SA.getLog(today);
      const boxes = SA.todayBoxes(today);
      const doneCount = boxes.filter((b) => b.done).length;
      const pct = boxes.length ? Math.round((doneCount / boxes.length) * 100) : 0;
      const sleepLow = h.sleep !== null && h.sleep < 6.5;
      const classes = (SA.state.classes || []).filter((c) => Number(c.day) === wd);
      const heavyCount = boxes.filter((b) => !b.done && SA.isHeavyBox(b)).length;
      const tip = TIPS[Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000) % TIPS.length];
      const c = modeCfg();
      const dayNum = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);

      // خط زمانی امروز: کلاس‌ها (قفل) + باکس‌ها
      const timeline = [];
      classes.forEach((cl) => timeline.push({ start: SA.timeToMin(cl.start), kind: 'class', cl }));
      boxes.forEach((b) => timeline.push({ start: b.start, kind: 'box', b }));
      timeline.sort((a, b) => a.start - b.start);

      let timelineHTML = '';
      if (!timeline.length) {
        timelineHTML = `<div class="empty">برای امروز برنامه‌ای ثبت نشده است.<br>در تب «برنامه‌ریز» برنامه هوشمند هفتگی را بساز.<br><button class="btn btn-primary btn-sm" data-action="goto-planner" type="button">رفتن به برنامه‌ریز</button><br><button class="link-btn" data-action="load-sample-empty" type="button">مشاهده با داده نمونه (تست)</button></div>`;
      } else {
        timelineHTML = timeline.map((it) => {
          if (it.kind === 'class') {
            return `
              <div class="box-item type-class locked-class">
                <div class="box-body">
                  <div class="box-title"><span>🔒 ${SA.esc(it.cl.title || 'کلاس')}</span><span class="badge badge-muted">قفل — کلاس ثابت</span></div>
                  <div class="box-meta"><span class="box-time">${SA.faTime(it.cl.start)}–${SA.faTime(it.cl.end)}</span></div>
                </div>
              </div>`;
          }
          return boxRowHTML(it.b, sleepLow);
        }).join('');
      }

      return `
        <section class="card hero-card">
          <div class="hero-top">
            <div>
              <div class="hero-date">${SA.esc(SA.faDateFull(today))}</div>
              <div class="hero-title">${pct >= 100 && boxes.length ? 'برنامه امروز کامل شد 🎉' : 'برنامه امروز'}</div>
            </div>
            <div class="hero-pct">${SA.fa(pct)}٪<small>پیشرفت امروز</small></div>
          </div>
          <div class="progress-wrap">
            <span>${boxes.length ? `${SA.fa(doneCount)} از ${SA.fa(boxes.length)} باکس انجام شد` : 'هنوز برنامه‌ای برای امروز نیست'}</span>
            <b id="todaySummary">${SA.fa(log.minutes)} دقیقه، ${SA.fa(log.tests)} تست</b>
          </div>
          <div class="progress ${pct >= 70 ? '' : pct >= 35 ? 'amber' : 'rose'}"><span style="width:${pct}%"></span></div>
        </section>

        ${sleepLow ? `
        <div class="alert" role="status">
          <span class="alert-icon">🌙</span>
          <div>
            <b>خواب دیشب کم بود (${SA.faNum(h.sleep, 1)} ساعت).</b>
            امروز تمرکز و دقت پایین‌تری داری. تست‌های سنگین و ریاضی را به باکس‌های عصر (۱۶ تا ۲۰) منتقل کن،
            بین جلسه‌ها ۵ تا ۱۰ دقیقه بیشتر استراحت کن و اگر شد ۲۰ دقیقه چرت کوتاه بعد از ناهار بزن.
            ${heavyCount ? `<br><button class="btn btn-sm" type="button" data-action="shift-heavy">انتقال خودکار ${SA.fa(heavyCount)} باکس سنگین به عصر</button>` : ''}
          </div>
        </div>` : (h.sleep !== null && h.energy !== null && h.energy <= 2 ? `
        <div class="alert info" role="status">
          <span class="alert-icon">🔋</span>
          <div><b>انرژی امروز پایین است.</b> با یک باکس سبک (مرور یا مطالعه روان) شروع کن و باکس‌های سنگین را برای وقتی که انرژی بیشتری داری نگه دار.</div>
        </div>` : '')}

        <section class="card">
          <div class="card-head">
            <div>
              <div class="card-title"><span class="dot"></span>خط زمانی امروز</div>
              <div class="card-sub">${classes.length ? `${SA.fa(classes.length)} کلاس ثابت (قفل)، ` : ''}${SA.fa(boxes.length)} باکس برنامه</div>
            </div>
          </div>
          <div class="box-list">${timelineHTML}</div>
        </section>

        <section class="card">
          <div class="card-head">
            <div>
              <div class="card-title"><span class="dot"></span>تایمر مطالعه پومودورو</div>
              <div class="card-sub">با تمام شدن هر جلسه تمرکز، دقیقه‌های مطالعه امروز خودکار ثبت می‌شود.</div>
            </div>
          </div>
          <div class="pomo">
            <div class="pomo-chips" role="group" aria-label="طول جلسه">
              ${Object.keys(POMO_MODES).map((k) => `<button type="button" class="chip" data-action="pomo-mode" data-mode="${k}">${POMO_MODES[k].label}</button>`).join('')}
            </div>
            <div class="pomo-clock" id="pomoClock" aria-live="off">${fmtClock(pomo.remaining)}</div>
            <div class="pomo-phase" id="pomoPhase"></div>
            <div class="pomo-controls">
              <button type="button" class="btn btn-primary" id="pomoStartBtn" data-action="pomo-toggle">شروع</button>
              <button type="button" class="btn" data-action="pomo-reset">ریست</button>
              <button type="button" class="btn btn-ghost" data-action="pomo-skip">مرحله بعد</button>
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <div>
              <div class="card-title"><span class="dot"></span>سلامت و انرژی امروز</div>
              <div class="card-sub">ثبت روزانه خواب، آب، تحرک و انرژی به مشاور کمک می‌کند برنامه را تنظیم کند.</div>
            </div>
          </div>
          <div class="health-grid">
            <div class="health-tile">
              <div class="ht-label"><span>خواب شب قبل</span><span>ساعت</span></div>
              <div class="ht-value">${h.sleep === null ? '—' : SA.faNum(h.sleep, 1)}</div>
              <div class="stepper">
                <button type="button" class="btn" data-action="sleep-step" data-delta="-0.5" aria-label="کاهش نیم ساعت">−</button>
                <button type="button" class="btn" data-action="sleep-step" data-delta="0.5" aria-label="افزایش نیم ساعت">+</button>
              </div>
            </div>
            <div class="health-tile">
              <div class="ht-label"><span>آب</span><span>لیوان</span></div>
              <div class="ht-value">${SA.fa(h.water)}</div>
              <div class="stepper">
                <button type="button" class="btn" data-action="water-step" data-delta="-1" aria-label="یک لیوان کمتر">−</button>
                <button type="button" class="btn" data-action="water-step" data-delta="1" aria-label="یک لیوان بیشتر">+</button>
              </div>
            </div>
            <div class="health-tile">
              <div class="ht-label"><span>تحرک / کشش</span><span>۱۵ تا ۳۰ دقیقه</span></div>
              <button type="button" class="btn move-toggle ${h.move ? 'on' : ''}" data-action="toggle-move">${h.move ? '✓ انجام شد' : 'انجام نشد — بزن'}</button>
            </div>
            <div class="health-tile">
              <div class="ht-label"><span>انرژی / تمرکز</span><span>۱ تا ۵</span></div>
              <div class="energy-row" role="group" aria-label="امتیاز انرژی">
                ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="energy-dot ${h.energy === n ? 'active' : ''}" data-action="energy" data-val="${n}" aria-label="انرژی ${SA.fa(n)}">${SA.fa(n)}</button>`).join('')}
              </div>
            </div>
          </div>
          <hr class="hr">
          <div class="form-grid">
            <div class="field">
              <label for="todayTests">تعداد تست امروز</label>
              <input id="todayTests" class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" value="${log.tests}" data-log="tests">
            </div>
            <div class="field">
              <label for="todayMinutes">دقیقه مطالعه امروز</label>
              <input id="todayMinutes" class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" value="${log.minutes}" data-log="minutes">
            </div>
          </div>
          <div class="section-hint" style="margin-top:8px">تیک زدن باکس «تست‌زنی زمان‌دار» تعداد تست هدف آن را خودکار به عدد امروز اضافه می‌کند.</div>
        </section>

        <section class="card">
          <div class="tip-card">
            <span class="tip-icon">💡</span>
            <div><b style="color:var(--text)">نکته امروز:</b> ${SA.esc(tip)}</div>
          </div>
        </section>

        <button type="button" class="creator-foot" data-action="goto-creator">طراحی و پشتیبانی: محمدجواد خسروی · <span dir="ltr">@khosravi3030mina</span></button>`;
    },

    after(el) {
      updatePomoUI();
      el.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const today = SA.todayYmd();
        if (action === 'pomo-mode') {
          pomo.mode = btn.dataset.mode;
          SA.state.settings.pomodoro = pomo.mode;
          SA.save();
          resetPomo(true);
          updatePomoUI();
        } else if (action === 'pomo-toggle') {
          if (pomo.running) pauseTimer(); else startTimer();
        } else if (action === 'pomo-reset') {
          resetPomo(true);
          updatePomoUI();
        } else if (action === 'pomo-skip') {
          skipPhase();
        } else if (action === 'sleep-step') {
          const h = SA.getHealth(today);
          const base = h.sleep === null ? 7 : h.sleep;
          const val = SA.clamp(Math.round((base + Number(btn.dataset.delta)) * 2) / 2, 0, 14);
          SA.setHealth(today, { sleep: val });
          SA.render();
        } else if (action === 'water-step') {
          const h = SA.getHealth(today);
          SA.setHealth(today, { water: Math.max(0, Math.min(20, h.water + Number(btn.dataset.delta))) });
          SA.render();
        } else if (action === 'toggle-move') {
          const h = SA.getHealth(today);
          SA.setHealth(today, { move: !h.move });
          SA.render();
        } else if (action === 'energy') {
          SA.setHealth(today, { energy: Number(btn.dataset.val) });
          SA.render();
        } else if (action === 'shift-heavy') {
          shiftHeavyToEvening(today);
        } else if (action === 'goto-planner') {
          SA.go('planner');
        }
      });
      el.addEventListener('change', (e) => {
        const t = e.target;
        if (t.dataset.action === 'toggle-box') {
          const box = SA.toggleBox(t.dataset.id, t.checked);
          SA.save(true);
          if (box) {
            if (t.checked) SA.toast(box.type === 'test' && box.tests ? `انجام شد! ${SA.fa(box.tests)} تست به امروز اضافه شد.` : 'انجام شد!');
          }
          SA.render();
        } else if (t.dataset.log) {
          const val = Math.max(0, Math.round(SA.toNum(t.value)));
          SA.setLog(SA.todayYmd(), { [t.dataset.log]: val });
          const lg = SA.getLog(SA.todayYmd());
          el.querySelector('#todaySummary').textContent = `${SA.fa(lg.minutes)} دقیقه، ${SA.fa(lg.tests)} تست`;
          SA.renderHeader();
          t.value = val;
          SA.toast('ثبت شد.');
        }
      });
    }
  };
})();
