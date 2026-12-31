/* ================= تب ۲: برنامه‌ریز هفتگی و جبران ۳ ماه ================= */
(function () {
  'use strict';
  const SA = window.SA;

  const FOLDS = ['classes', 'budget', 'backlog', 'guide'];
  function draft() {
    if (!SA.drafts.planner) SA.drafts.planner = { day: SA.weekdayIndex(new Date()), open: {} };
    return SA.drafts.planner;
  }

  function subjectOptions(selected, includeAll) {
    const list = includeAll ? SA.state.settings.subjects : SA.activeSubjects();
    return list.map((s) => `<option value="${s.id}" ${String(selected) === s.id ? 'selected' : ''}>${SA.esc(s.name)}${s.active ? '' : ' (غیرفعال)'}</option>`).join('');
  }
  function dayOptions(selected) {
    return SA.DAY_NAMES.map((n, i) => `<option value="${i}" ${Number(selected) === i ? 'selected' : ''}>${n}</option>`).join('');
  }

  function classesBody() {
    const st = SA.state;
    const list = st.classes.slice().sort((a, b) => Number(a.day) - Number(b.day) || String(a.start).localeCompare(String(b.start)));
    return `
      <label class="inline-check"><input type="checkbox" data-flag="noClasses" ${st.flags.noClasses ? 'checked' : ''}> این هفته کلاس ثابتی ندارم</label>
      <div class="form-grid">
        <div class="field span-2"><label>عنوان کلاس</label><input class="input" id="clTitle" type="text" placeholder="مثلاً مدرسه، کلاس ریاضی، کلاس زبان" maxlength="60"></div>
        <div class="field"><label>روز هفته</label><select class="input" id="clDay">${dayOptions(0)}</select></div>
        <div class="field"><label>ساعت شروع</label><input class="input" id="clStart" type="time" value="08:00"></div>
        <div class="field"><label>ساعت پایان</label><input class="input" id="clEnd" type="time" value="13:00"></div>
        <div class="field" style="flex:0 0 auto"><label>&nbsp;</label><button type="button" class="btn btn-primary" data-action="add-class">افزودن کلاس</button></div>
      </div>
      ${list.length ? `<div class="mini-list">${list.map((c) => `
        <div class="mini-item">
          <div class="mi-main">
            <div class="mi-title">${SA.esc(c.title || 'کلاس')}</div>
            <div class="mi-sub">${SA.DAY_NAMES[Number(c.day)] || '—'} · ${SA.faTime(c.start)} تا ${SA.faTime(c.end)}، قفل در برنامه</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-action="del-class" data-id="${c.id}">حذف</button>
        </div>`).join('')}</div>` : `<div class="section-hint">هنوز کلاسی ثبت نشده است. زمان کلاس‌ها در برنامه قفل می‌شود و باکس مطالعه روی آن قرار نمی‌گیرد.</div>`}`;
  }

  function budgetBody() {
    const st = SA.state;
    const list = st.budgets.slice().sort((a, b) => (a.period === b.period ? 0 : a.period === 'weekly' ? -1 : 1));
    const examDayOpts = `<option value="">بدون آزمون در این هفته</option>` + SA.DAY_NAMES.map((n, i) => `<option value="${i}">${n}</option>`).join('');
    return `
      <div class="section-hint">بودجه‌بندی آزمون بعدی: برای هر درس مبحث، ساعت مطالعه هدف و تعداد تست هدف را ثبت کن. این اعداد مبنای باکس‌های «مطالعه» و «تست‌زنی» در برنامه می‌شوند.</div>
      <div class="form-grid">
        <div class="field"><label>دوره آزمون</label><select class="input" id="bgPeriod"><option value="weekly">آزمون هفتگی</option><option value="monthly">آزمون ماهانه</option></select></div>
        <div class="field"><label>درس</label><select class="input" id="bgSubject">${subjectOptions(null, true)}</select></div>
        <div class="field span-2"><label>مبحث / فصل</label><input class="input" id="bgTopic" type="text" placeholder="مثلاً فصل ۳: نسبت و تناسب" maxlength="80"></div>
        <div class="field"><label>هدف مطالعه (ساعت)</label><input class="input" id="bgHours" type="text" inputmode="decimal" dir="ltr" style="text-align:center" value="2"></div>
        <div class="field"><label>هدف تعداد تست</label><input class="input" id="bgTests" type="text" inputmode="numeric" dir="ltr" style="text-align:center" value="20"></div>
        <div class="field"><label>روز آزمون هفتگی (اختیاری)</label><select class="input" id="bgExamDay">${examDayOpts}</select></div>
        <div class="field" style="flex:0 0 auto"><label>&nbsp;</label><button type="button" class="btn btn-primary" data-action="add-budget">افزودن</button></div>
      </div>
      ${list.length ? `<div class="mini-list">${list.map((b) => `
        <div class="mini-item">
          <div class="mi-main">
            <div class="mi-title">${SA.esc(SA.subjectName(b.subject))} <span class="badge ${b.period === 'weekly' ? 'badge-teal' : 'badge-blue'}">${b.period === 'weekly' ? 'هفتگی' : 'ماهانه'}</span>${b.examDay !== null && b.examDay !== undefined && b.examDay !== '' ? ` <span class="badge badge-rose">آزمون: ${SA.DAY_NAMES[Number(b.examDay)]}</span>` : ''}</div>
            <div class="mi-sub">${SA.esc(b.topic || '—')}، ${SA.faNum(b.studyHours)} ساعت، ${SA.fa(b.tests)} تست</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-action="del-budget" data-id="${b.id}">حذف</button>
        </div>`).join('')}</div>` : `<div class="section-hint">هنوز بودجه‌بندی ثبت نشده است. اگر درسی بودجه نداشته باشد، با موضوع «مطالعه مفهومی» و ۲۰ تست هدف برنامه‌ریزی می‌شود.</div>`}`;
  }

  function backlogBody() {
    const st = SA.state;
    const list = st.backlog.slice().sort((a, b) => (a.done === b.done ? (SA.PRIORITY_ORDER[a.priority] ?? 1) - (SA.PRIORITY_ORDER[b.priority] ?? 1) : a.done ? 1 : -1));
    const prOpts = ['high', 'medium', 'low'].map((p) => `<option value="${p}" ${p === 'medium' ? 'selected' : ''}>${SA.PRIORITY_LABEL[p]}</option>`).join('');
    return `
      <label class="inline-check"><input type="checkbox" data-flag="noBacklog" ${st.flags.noBacklog ? 'checked' : ''}> از سه ماه گذشته عقب‌افتادگی ندارم</label>
      <div class="form-grid">
        <div class="field"><label>درس</label><select class="input" id="blSubject">${subjectOptions(null, true)}</select></div>
        <div class="field"><label>اولویت</label><select class="input" id="blPriority">${prOpts}</select></div>
        <div class="field span-2"><label>مبحث</label><input class="input" id="blTopic" type="text" placeholder="مثلاً فصل ۲: اعداد صحیح" maxlength="80"></div>
        <div class="field span-2"><button type="button" class="btn btn-primary btn-block" data-action="add-backlog">افزودن به لیست جبران</button></div>
      </div>
      ${list.length ? `<div class="mini-list">${list.map((b) => `
        <div class="mini-item ${b.done ? 'done' : ''}">
          <input type="checkbox" data-action="toggle-backlog" data-id="${b.id}" ${b.done ? 'checked' : ''} aria-label="بسته شد">
          <div class="mi-main">
            <div class="mi-title">${SA.esc(SA.subjectName(b.subject))} — ${SA.esc(b.topic)}</div>
            <div class="mi-sub">
              <span class="badge ${b.priority === 'high' ? 'badge-rose' : b.priority === 'medium' ? 'badge-amber' : 'badge-muted'}">اولویت ${SA.PRIORITY_LABEL[b.priority] || 'متوسط'}</span>
              ${b.source === 'exam' ? '<span class="badge badge-violet">از تحلیل آزمون</span>' : ''}
              ${b.done ? '<span class="badge badge-green">بسته شد</span>' : ''}
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-action="del-backlog" data-id="${b.id}">حذف</button>
        </div>`).join('')}</div>` : `<div class="section-hint">عقب‌افتادگی‌های سه ماه گذشته را با اولویت ثبت کن. ۲۰٪ ظرفیت هفته به جبران این مباحث و مرور فاصله‌ای اختصاص می‌یابد.</div>`}`;
  }

  function guideBody() {
    return `
      <div class="advice-body" style="padding:0">
        <p><b>الگوریتم برنامه‌ساز چه می‌کند؟</b></p>
        <ul>
          <li>ساعت‌های کلاس ثابت را <b>قفل</b> می‌کند و ۱۵ دقیقه استراحت بعد از هر کلاس می‌گذارد.</li>
          <li>برای هر درس فعال، یک باکس <b>مطالعه آموزشی</b> و یک باکس <b>تست‌زنی زمان‌دار</b> در هفته می‌گذارد.</li>
          <li>دروس سنگین (ریاضی، علوم، استعداد تحلیلی) را در ساعت‌های <b>صبح</b> قرار می‌دهد.</li>
          <li><b>۲۰٪ ظرفیت هفته</b> را به جبران عقب‌افتادگی و مرور فاصله‌ای (۱، ۳، ۷ و ۳۰ روز بعد) می‌دهد.</li>
          <li>اگر آزمونی در هفته ثبت شده باشد، در <b>روز آزمون یا فردای آن</b> باکس اجباری <b>تحلیل آزمون</b> می‌گذارد.</li>
          <li>اگر ظرفیت زیاد باشد، دور دوم باکس‌ها را برای دروس اضافه می‌کند.</li>
        </ul>
      </div>`;
  }

  function boxCardHTML(b) {
    const sName = SA.subjectName(b.subject);
    return `
      <div class="box-item type-${b.type} ${b.done ? 'done' : ''}" data-box="${b.id}">
        <label class="box-check" aria-label="تیک زدن">
          <input type="checkbox" data-action="toggle-box" data-id="${b.id}" ${b.done ? 'checked' : ''}>
        </label>
        <div class="box-body">
          <div class="box-title">
            <span>${SA.esc(b.title)}</span>
            ${b.subject ? `<span class="badge badge-muted">${SA.esc(sName)}</span>` : ''}
            ${b.mandatory ? '<span class="badge badge-rose">اجباری</span>' : ''}
          </div>
          <div class="box-meta">
            <span class="box-time">${SA.faRange(b.start, b.end)}</span>
            <span>${SA.fa(b.duration)} دقیقه</span>
            ${b.type === 'test' && b.tests ? `<span>هدف: ${SA.fa(b.tests)} تست</span>` : ''}
            ${b.priority ? `<span class="badge ${b.priority === 'high' ? 'badge-rose' : b.priority === 'medium' ? 'badge-amber' : 'badge-muted'}">اولویت ${SA.PRIORITY_LABEL[b.priority]}</span>` : ''}
          </div>
          ${b.topic ? `<div class="box-topic">${SA.esc(b.topic)}</div>` : ''}
        </div>
        <div class="box-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-action="edit-box" data-id="${b.id}" aria-label="ویرایش باکس">✎</button>
          <button type="button" class="btn btn-sm btn-danger" data-action="del-box" data-id="${b.id}" aria-label="حذف باکس">✕</button>
        </div>
      </div>`;
  }

  function openEditBox(box) {
    const d = draft();
    const typeOpts = ['study', 'test', 'review', 'backlog', 'analysis'].map((t) => `<option value="${t}" ${box.type === t ? 'selected' : ''}>${SA.TYPE_LABEL[t]}</option>`).join('');
    const durOpts = [25, 30, 45, 60, 75, 90, 120].filter((v, i, a) => a.indexOf(v) === i || v === box.duration)
      .concat(durOptsMissing(box.duration)).sort((a, b) => a - b)
      .map((v) => `<option value="${v}" ${Number(box.duration) === v ? 'selected' : ''}>${SA.fa(v)} دقیقه</option>`).join('');
    const subjOpts = `<option value="">عمومی / بدون درس</option>` + subjectOptions(box.subject, true);
    SA.openModal({
      title: 'ویرایش باکس',
      submitLabel: 'ذخیره تغییرات',
      body: `
        <div class="form-grid">
          <div class="field"><label>روز هفته</label><select class="input" name="day">${dayOptions(box.day)}</select></div>
          <div class="field"><label>ساعت شروع</label><input class="input" name="start" type="time" value="${SA.minToTime(box.start)}"></div>
          <div class="field"><label>مدت</label><select class="input" name="duration">${durOpts}</select></div>
          <div class="field"><label>نوع باکس</label><select class="input" name="type">${typeOpts}</select></div>
          <div class="field span-2"><label>عنوان</label><input class="input" name="title" type="text" value="${SA.esc(box.title)}" maxlength="80"></div>
          <div class="field span-2"><label>درس</label><select class="input" name="subject">${subjOpts}</select></div>
          <div class="field span-2"><label>مبحث / توضیح</label><input class="input" name="topic" type="text" value="${SA.esc(box.topic || '')}" maxlength="120"></div>
          <div class="field span-2"><label>تعداد تست هدف (فقط برای باکس تست‌زنی)</label><input class="input" name="tests" type="text" inputmode="numeric" dir="ltr" style="text-align:center" value="${Number(box.tests) || 0}"></div>
        </div>
        <div class="section-hint">جابه‌جایی باکس: روز یا ساعت شروع را عوض کن. باکس نمی‌تواند روی کلاس ثابت (قفل) بیفتد.</div>`,
      onSubmit(form) {
        const f = form.elements;
        const day = Number(f.day.value);
        const start = SA.timeToMin(f.start.value);
        if (Number.isNaN(start)) { SA.toast('ساعت شروع نامعتبر است.', 'error'); return false; }
        const dur = Number(f.duration.value) || box.duration;
        const end = start + dur;
        if (end > 24 * 60) { SA.toast('ساعت پایان از نیمه‌شب عبور می‌کند.', 'error'); return false; }
        // تداخل با کلاس قفل‌شده
        const clash = (SA.state.classes || []).some((c) => Number(c.day) === day && start < SA.timeToMin(c.end) && end > SA.timeToMin(c.start));
        if (clash) { SA.toast('این زمان با کلاس ثابت (قفل) تداخل دارد.', 'error'); return false; }
        const ws = SA.parseYmd(SA.state.plan.weekStart);
        box.day = day;
        box.date = SA.ymd(SA.addDays(ws, day));
        box.start = start;
        box.end = end;
        box.duration = dur;
        box.type = f.type.value;
        box.title = f.title.value.trim() || SA.TYPE_LABEL[box.type];
        box.subject = f.subject.value || null;
        box.topic = f.topic.value.trim();
        box.tests = Math.max(0, Math.round(SA.toNum(f.tests.value)));
        SA.save(true);
        SA.toast('باکس ویرایش شد.');
        SA.render();
      }
    });
  }
  function durOptsMissing(d) {
    const base = [25, 30, 45, 60, 75, 90, 120];
    return base.includes(Number(d)) ? [] : [Number(d) || 45];
  }

  SA.views.planner = {
    render() {
      const st = SA.state;
      const d = draft();
      const plan = st.plan;
      const todayIdx = SA.weekdayIndex(new Date());
      const thisWeekStart = SA.ymd(SA.weekStart(new Date()));
      const planIsCurrent = plan && plan.weekStart === thisWeekStart;

      let planHTML = '';
      if (!plan) {
        planHTML = `<div class="card"><div class="empty">هنوز برنامه‌ای تولید نشده است.<br>سه فرم پایین را کامل کن و دکمه «تولید برنامه هوشمند هفتگی» را بزن.<br><button class="link-btn" data-action="load-sample-empty" type="button">مشاهده با داده نمونه (تست)</button></div></div>`;
      } else {
        const selDay = SA.drafts.planner.day;
        const ws = SA.parseYmd(plan.weekStart);
        const dayDate = SA.ymd(SA.addDays(ws, selDay));
        const boxes = plan.boxes.filter((b) => b.day === selDay).sort((a, b) => a.start - b.start);
        const classes = (st.classes || []).filter((c) => Number(c.day) === selDay);
        const timeline = [];
        classes.forEach((cl) => timeline.push({ start: SA.timeToMin(cl.start), kind: 'class', cl }));
        boxes.forEach((b) => timeline.push({ start: b.start, kind: 'box', b }));
        timeline.sort((a, b) => a.start - b.start);
        const stt = plan.stats || {};
        const totalMin = SA.sum(plan.boxes, (b) => b.duration);
        const doneN = plan.boxes.filter((b) => b.done).length;
        const cov = SA.planCoverage(plan);
        const analysisN = plan.boxes.filter((b) => b.type === 'analysis').length;

        const tabsHTML = SA.DAY_NAMES.map((n, i) => {
          const ds = SA.ymd(SA.addDays(ws, i));
          const cnt = plan.boxes.filter((b) => b.day === i).length;
          return `<button type="button" class="day-tab ${i === selDay ? 'active' : ''} ${ds === SA.todayYmd() ? 'today' : ''}" data-action="day-tab" data-day="${i}">
            ${n}<small>${SA.faDateShort(ds)}، ${SA.fa(cnt)} باکس</small>
          </button>`;
        }).join('');

        const listHTML = timeline.length ? timeline.map((it) => {
          if (it.kind === 'class') {
            return `
              <div class="box-item type-class locked-class">
                <div class="box-body">
                  <div class="box-title"><span>🔒 ${SA.esc(it.cl.title || 'کلاس')}</span><span class="badge badge-muted">قفل — کلاس ثابت</span></div>
                  <div class="box-meta"><span class="box-time">${SA.faTime(it.cl.start)}–${SA.faTime(it.cl.end)}</span></div>
                </div>
              </div>`;
          }
          return boxCardHTML(it.b);
        }).join('') : `<div class="empty">این روز باکس برنامه ندارد.${classes.length ? '' : ' می‌توانی از فرم‌های پایین، کلاس یا بودجه را ویرایش کنی و برنامه را دوباره بسازی.'}</div>`;

        const warn = [];
        if (!planIsCurrent) warn.push('این برنامه مربوط به هفته‌های قبل است. برای هفته جاری دوباره برنامه بساز.');
        if (cov.missingStudy.length) warn.push('بدون باکس مطالعه: ' + cov.missingStudy.join('، '));
        if (cov.missingTest.length) warn.push('بدون باکس تست: ' + cov.missingTest.join('، '));

        planHTML = `
          <div class="card">
            <div class="card-head">
              <div>
                <div class="card-title"><span class="dot"></span>برنامه هفته ${SA.faDateShort(plan.weekStart)} تا ${SA.faDateShort(SA.ymd(SA.addDays(ws, 6)))}</div>
                <div class="card-sub">${SA.fa(doneN)} از ${SA.fa(plan.boxes.length)} باکس انجام شد</div>
              </div>
            </div>
            <div class="plan-stats">
              <div class="stat"><b>${SA.faNum(totalMin / 60, 1)}</b><span>ساعت برنامه</span></div>
              <div class="stat"><b>${SA.fa(Math.round(stt.reserveShare || 0))}٪</b><span>سهم جبران و مرور</span></div>
              <div class="stat"><b>${SA.fa(analysisN)}</b><span>باکس تحلیل آزمون</span></div>
            </div>
            ${warn.length ? `<div class="alert" style="margin-top:10px"><span class="alert-icon">⚠️</span><div>${warn.map(SA.esc).join('<br>')}</div></div>` : ''}
          </div>
          <div class="day-tabs" role="tablist" aria-label="روزهای هفته">${tabsHTML}</div>
          <div class="card">
            <div class="card-head">
              <div>
                <div class="card-title"><span class="dot"></span>${SA.DAY_NAMES[selDay]} ${SA.esc(SA.faDateShort(dayDate))}</div>
                <div class="card-sub">${SA.fa(boxes.length)} باکس، ${SA.fa(SA.sum(boxes, (b) => b.duration))} دقیقه${classes.length ? `، ${SA.fa(classes.length)} کلاس قفل‌شده` : ''}</div>
              </div>
            </div>
            <div class="box-list">${listHTML}</div>
          </div>`;
      }

      const open = (k) => (d.open[k] ? 'open' : '');
      const foldsHTML = `
        <details class="fold" data-fold="classes" ${open('classes')}>
          <summary>
            <span class="sum-left"><span class="step-num">۱</span><span>کلاس‌های ثابت هفته</span></span>
            <span class="sum-meta">${SA.fa(st.classes.length)} کلاس <span class="chev">▾</span></span>
          </summary>
          <div class="fold-body">${classesBody()}</div>
        </details>
        <details class="fold" data-fold="budget" ${open('budget')}>
          <summary>
            <span class="sum-left"><span class="step-num">۲</span><span>بودجه‌بندی آزمون هفتگی و ماهانه</span></span>
            <span class="sum-meta">${SA.fa(st.budgets.length)} مورد <span class="chev">▾</span></span>
          </summary>
          <div class="fold-body">${budgetBody()}</div>
        </details>
        <details class="fold" data-fold="backlog" ${open('backlog')}>
          <summary>
            <span class="sum-left"><span class="step-num">۳</span><span>عقب‌افتادگی ۳ ماه گذشته</span></span>
            <span class="sum-meta">${SA.fa(st.backlog.filter((b) => !b.done).length)} مبحث باز <span class="chev">▾</span></span>
          </summary>
          <div class="fold-body">${backlogBody()}</div>
        </details>
        <details class="fold" data-fold="guide" ${open('guide')}>
          <summary>
            <span class="sum-left"><span class="step-num">؟</span><span>الگوریتم برنامه‌ساز</span></span>
            <span class="sum-meta"><span class="chev">▾</span></span>
          </summary>
          <div class="fold-body">${guideBody()}</div>
        </details>`;

      return `
        ${planHTML}
        <div class="section-hint" style="padding:0 4px">برای تولید برنامه، سه فرم زیر باید کامل باشند (یا گزینه «ندارم» تیک بخورد).</div>
        ${foldsHTML}
        <div class="gen-bar">
          <button type="button" class="btn btn-primary btn-block" data-action="generate">⚡ تولید برنامه هوشمند هفتگی</button>
        </div>`;
    },

    after(el) {
      const d = draft();
      // ذخیره وضعیت باز بودن فرم‌ها
      el.querySelectorAll('details.fold').forEach((det) => {
        det.addEventListener('toggle', () => { d.open[det.dataset.fold] = det.open; });
      });

      el.addEventListener('change', (e) => {
        const t = e.target;
        if (t.dataset.flag) {
          SA.state.flags[t.dataset.flag] = t.checked;
          SA.save();
          SA.toast(t.checked ? 'ثبت شد.' : 'ثبت شد.');
        } else if (t.dataset.action === 'toggle-box') {
          const box = SA.toggleBox(t.dataset.id, t.checked);
          SA.save(true);
          if (box && t.checked && box.type === 'test' && box.tests) SA.toast(`${SA.fa(box.tests)} تست به تست‌های ${box.date === SA.todayYmd() ? 'امروز' : SA.faDate(box.date)} اضافه شد.`);
          SA.render();
        } else if (t.dataset.action === 'toggle-backlog') {
          const it = SA.state.backlog.find((b) => b.id === t.dataset.id);
          if (it) {
            it.done = t.checked;
            it.doneDate = t.checked ? SA.todayYmd() : null;
            SA.save(true);
            SA.toast(t.checked ? 'مبحث بسته شد. آفرین!' : 'به لیست باز برگشت.');
            SA.render();
          }
        }
      });

      el.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const act = btn.dataset.action;
        const st = SA.state;

        if (act === 'day-tab') {
          d.day = Number(btn.dataset.day);
          SA.render();
        } else if (act === 'generate') {
          this.generate(btn);
        } else if (act === 'add-class') {
          const title = (el.querySelector('#clTitle').value || '').trim();
          const day = Number(el.querySelector('#clDay').value);
          const start = el.querySelector('#clStart').value;
          const end = el.querySelector('#clEnd').value;
          if (!start || !end || SA.timeToMin(end) <= SA.timeToMin(start)) { SA.toast('ساعت پایان باید بعد از ساعت شروع باشد.', 'error'); return; }
          st.classes.push({ id: SA.uid('c'), title: title || 'کلاس', day, start, end });
          st.flags.noClasses = false;
          SA.save(true);
          SA.toast('کلاس اضافه شد و در برنامه قفل می‌شود.');
          d.open.classes = true;
          SA.render();
        } else if (act === 'del-class') {
          st.classes = st.classes.filter((c) => c.id !== btn.dataset.id);
          SA.save(true);
          d.open.classes = true;
          SA.render();
        } else if (act === 'add-budget') {
          const subject = el.querySelector('#bgSubject').value;
          const topic = (el.querySelector('#bgTopic').value || '').trim();
          const period = el.querySelector('#bgPeriod').value;
          const studyHours = Math.max(0, SA.toNum(el.querySelector('#bgHours').value));
          const tests = Math.max(0, Math.round(SA.toNum(el.querySelector('#bgTests').value)));
          const ed = el.querySelector('#bgExamDay').value;
          if (!topic) { SA.toast('مبحث یا فصل را وارد کن.', 'error'); return; }
          st.budgets.push({
            id: SA.uid('g'), period, subject, topic, studyHours, tests,
            examDay: period === 'weekly' && ed !== '' ? Number(ed) : null
          });
          SA.save(true);
          SA.toast('بودجه‌بندی اضافه شد.');
          d.open.budget = true;
          SA.render();
        } else if (act === 'del-budget') {
          st.budgets = st.budgets.filter((b) => b.id !== btn.dataset.id);
          SA.save(true);
          d.open.budget = true;
          SA.render();
        } else if (act === 'add-backlog') {
          const subject = el.querySelector('#blSubject').value;
          const topic = (el.querySelector('#blTopic').value || '').trim();
          const priority = el.querySelector('#blPriority').value;
          if (!topic) { SA.toast('نام مبحث را وارد کن.', 'error'); return; }
          st.backlog.push({ id: SA.uid('k'), subject, topic, priority, done: false, source: 'manual', createdAt: SA.todayYmd(), doneDate: null });
          st.flags.noBacklog = false;
          SA.save(true);
          SA.toast('به لیست جبران اضافه شد.');
          d.open.backlog = true;
          SA.render();
        } else if (act === 'del-backlog') {
          st.backlog = st.backlog.filter((b) => b.id !== btn.dataset.id);
          SA.save(true);
          d.open.backlog = true;
          SA.render();
        } else if (act === 'edit-box') {
          const box = st.plan && st.plan.boxes.find((b) => b.id === btn.dataset.id);
          if (box) openEditBox(box);
        } else if (act === 'del-box') {
          const id = btn.dataset.id;
          SA.confirm('حذف باکس', 'این باکس از برنامه هفته حذف شود؟', () => {
            if (SA.state.plan) {
              SA.state.plan.boxes = SA.state.plan.boxes.filter((b) => b.id !== id);
              SA.save(true);
              SA.render();
            }
          }, 'حذف');
        }
      });
    },

    generate() {
      const st = SA.state;
      const d = draft();
      const errs = [];
      if (!st.classes.length && !st.flags.noClasses) errs.push({ key: 'classes', msg: 'فرم ۱: کلاس‌های ثابت هفته را ثبت کن یا گزینه «کلاس ثابت ندارم» را تیک بزن.' });
      if (!st.budgets.length) errs.push({ key: 'budget', msg: 'فرم ۲: حداقل یک بودجه‌بندی آزمون (درس، مبحث، ساعت و تعداد تست) ثبت کن.' });
      if (!st.backlog.length && !st.flags.noBacklog) errs.push({ key: 'backlog', msg: 'فرم ۳: عقب‌افتادگی‌های سه ماه گذشته را ثبت کن یا گزینه «عقب‌افتادگی ندارم» را تیک بزن.' });
      if (errs.length) {
        d.open[errs[0].key] = true;
        SA.toast(errs[0].msg, 'error');
        SA.render();
        return;
      }
      const plan = SA.generatePlan();
      if (plan.error) { SA.toast(plan.error, 'error'); return; }
      d.day = SA.weekdayIndex(new Date());
      const cov = SA.planCoverage(plan);
      let msg = `برنامه ساخته شد: ${SA.fa(plan.boxes.length)} باکس، ${SA.faNum(plan.stats.byType.study ? SA.sum(plan.boxes, (b) => b.duration) / 60 : 0, 1)} ساعت.`;
      if (cov.missingStudy.length || cov.missingTest.length) msg += ' توجه: برای برخی دروس ظرفیت کافی نبود.';
      SA.toast(msg);
      SA.render();
    }
  };
})();
