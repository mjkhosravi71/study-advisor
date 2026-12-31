/* ================= تب ۳: آزمون، تحلیل و کارنامه ================= */
(function () {
  'use strict';
  const SA = window.SA;

  /* بانک چک‌لیست و راهنمای ساخت آزمون استاندارد */
  const GUIDE_BANK = {
    math: { q: 20, time: 35, method: 'تست چهارگزینه‌ای با نمره منفی؛ حداقل ۵ سؤال محاسباتی و ۵ سؤال مفهومی. زمان را دقیق بگیر و بعد از آزمون همه گزینه‌ها را بررسی کن.' },
    farsi: { q: 25, time: 25, method: 'تست چهارگزینه‌ای: ۸ سؤال آرایه و زیبایی‌شناسی، ۸ سؤال دستور و نگارش، ۹ سؤال درک متن و واژگان. متن‌ها را با دقت و یک‌بار بخوان.' },
    science: { q: 25, time: 30, method: 'تست ترکیبی: ۱۵ سؤال مفهومی و ۱۰ سؤال محاسباتی/شکل‌خوانی. برای هر سؤال شکل‌دار، ابتدا واحدها و داده‌ها را مشخص کن.' },
    social: { q: 20, time: 20, method: 'تست چهارگزینه‌ای: ۱۰ سؤال دانشی (تاریخ، جغرافیا، مدنی) و ۱۰ سؤال تفسیر نقشه و نمودار. گزینه‌های شبیه‌هم را با دقت جدا کن.' },
    gifts: { q: 15, time: 12, method: 'تست چهارگزینه‌ای از متن، آیات و احادیث؛ بیشتر سؤال‌ها درک مفهوم است. متن هر درس را یک‌بار قبل از تست مرور کن.' },
    quran: { q: 15, time: 12, method: 'تست ترجمه، پیام آیه و حفظ؛ برای هر سؤال، کلمات کلیدی آیه را مشخص کن و بین گزینه‌های نزدیک تفاوت بگذار.' },
    arabic: { q: 15, time: 15, method: 'تست ترکیبی: ۵ سؤال ترجمه، ۵ سؤال قواعد و ۵ سؤال درک مطلب. قواعد را با مثال تمرین کن، نه فقط حفظ کردن.' },
    analytical: { q: 20, time: 30, method: 'تست استعداد تحلیلی: الگوهای عددی، شکل، منطق و استدلال. الگوها را روی کاغذ یادداشت کن و به سؤال‌های شک‌دار گیر نده.' },
    english: { q: 20, time: 25, method: 'تست واژگان، گرامر و درک مطلب؛ ۱۰ سؤال واژگان، ۵ سؤال گرامر و ۵ سؤال reading. برای درک مطلب اول سؤال‌ها را بخوان.' }
  };

  function examDraft() { return SA.drafts.examForm || null; }
  function newExamDraft() {
    const sections = {};
    SA.activeSubjects().forEach((s) => { sections[s.id] = { topic: '', total: '', correct: '', wrong: '', blank: '' }; });
    SA.drafts.examForm = { title: '', date: SA.todayYmd(), type: 'weekly', negative: true, sections };
    return SA.drafts.examForm;
  }

  /** همگام‌سازی خودکار لیست جبران با نتیجه و تحلیل آزمون */
  SA.syncExamBacklog = function (exam) {
    const st = SA.state;
    const desired = [];
    (exam.sections || []).forEach((sec) => {
      const p = SA.sectionPercent(sec, exam.negative);
      const a = (exam.analysis && exam.analysis[sec.subject]) || {};
      const weak = Number(a.weak) > 0;
      if (p < 50 || weak) {
        desired.push({
          subject: sec.subject,
          topic: sec.topic && String(sec.topic).trim() ? String(sec.topic).trim() : SA.subjectName(sec.subject),
          priority: (weak || p < 35) ? 'high' : 'medium'
        });
      }
    });
    // حذف موارد این آزمون که دیگر لازم نیستند (موارد بسته‌شده حفظ می‌شوند)
    st.backlog = st.backlog.filter((b) => {
      if (b.source !== 'exam' || b.examId !== exam.id) return true;
      const d = desired.find((x) => x.subject === b.subject && x.topic === b.topic);
      if (!d) return !!b.done;
      return true;
    });
    desired.forEach((d) => {
      let ex = st.backlog.find((b) => b.source === 'exam' && b.examId === exam.id && b.subject === d.subject && b.topic === d.topic);
      if (!ex) {
        // جلوگیری از تکرار: اگر همین مبحث از آزمون قبلی به‌صورت باز در لیست است، همان کافی است
        const other = st.backlog.find((b) => b.source === 'exam' && !b.done && b.subject === d.subject && b.topic === d.topic);
        if (other) { if (d.priority === 'high') other.priority = 'high'; return; }
      }
      if (ex) { ex.priority = d.priority; return; }
      st.backlog.push({
        id: SA.uid('k'), subject: d.subject, topic: d.topic, priority: d.priority,
        done: false, source: 'exam', examId: exam.id, examTitle: exam.title,
        createdAt: SA.todayYmd(), doneDate: null
      });
    });
    return desired.length;
  };

  const TYPE_NAMES = { weekly: 'آزمون هفتگی', monthly: 'آزمون ماهانه', school: 'آزمون مدرسه/تشریحی' };

  function secRowHTML(s, sec) {
    return `
      <div class="exam-section" data-sec="${s.id}">
        <div class="exam-section-head">
          <span class="name">${SA.esc(s.name)}</span>
          <span class="pct-pill" data-pct>—</span>
        </div>
        <input class="input" type="text" data-field="topic" placeholder="مبحث / فصل (اختیاری)" value="${SA.esc(sec.topic || '')}" maxlength="80" aria-label="مبحث ${SA.esc(s.name)}">
        <div class="sec-inputs" style="margin-top:8px">
          <div><label>کل سؤال</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-field="total" value="${sec.total === '' ? '' : sec.total}"></div>
          <div><label>صحیح</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-field="correct" value="${sec.correct === '' ? '' : sec.correct}"></div>
          <div><label>غلط</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-field="wrong" value="${sec.wrong === '' ? '' : sec.wrong}"></div>
          <div><label>نزده</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-field="blank" value="${sec.blank === '' ? '' : sec.blank}"></div>
        </div>
      </div>`;
  }

  function formHTML() {
    const d = examDraft();
    const subjects = SA.activeSubjects();
    return `
      <section class="card" id="examForm">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>ثبت کارنامه آزمون</div>
            <div class="card-sub">برای هر درسی که آزمون دادی، تعداد کل، صحیح، غلط و نزده را وارد کن. درس‌های بدون سؤال را خالی بگذار.</div>
          </div>
        </div>
        <div class="form-grid">
          <div class="field span-2"><label for="exTitle">عنوان آزمون</label><input class="input" id="exTitle" type="text" placeholder="مثلاً آزمون هفتگی ۱۲ خرداد" value="${SA.esc(d.title)}" maxlength="60"></div>
          <div class="field"><label for="exDate">تاریخ آزمون</label><input class="input" id="exDate" type="date" value="${SA.esc(d.date)}"></div>
          <div class="field"><label for="exType">نوع آزمون</label><select class="input" id="exType">
            <option value="weekly" ${d.type === 'weekly' ? 'selected' : ''}>هفتگی (تستی)</option>
            <option value="monthly" ${d.type === 'monthly' ? 'selected' : ''}>ماهانه (تستی)</option>
            <option value="school" ${d.type === 'school' ? 'selected' : ''}>مدرسه / تشریحی</option>
          </select></div>
          <div class="field span-2">
            <label class="inline-check"><input type="checkbox" id="exNegative" ${d.negative ? 'checked' : ''}> این آزمون نمره منفی دارد</label>
          </div>
        </div>
        <div class="section-hint" style="margin:8px 0 10px">فرمول با نمره منفی: ((صحیح × ۳ − غلط) ÷ (کل × ۳)) × ۱۰۰ &nbsp;|&nbsp; بدون نمره منفی: (صحیح ÷ کل) × ۱۰۰</div>
        ${subjects.map((s) => secRowHTML(s, d.sections[s.id] || { topic: '', total: '', correct: '', wrong: '', blank: '' })).join('')}
        <div class="form-row" style="margin-top:12px">
          <button type="button" class="btn btn-primary" data-action="save-exam">ذخیره کارنامه</button>
          <button type="button" class="btn btn-ghost" data-action="cancel-exam">انصراف</button>
        </div>
      </section>`;
  }

  function examCardHTML(exam) {
    const p = SA.examPercent(exam);
    const linked = SA.state.backlog.filter((b) => b.source === 'exam' && b.examId === exam.id);
    const open = !!(SA.drafts.analysisOpen && SA.drafts.analysisOpen[exam.id]);
    const secs = exam.sections || [];
    return `
      <section class="card">
        <div class="exam-card-head">
          <div>
            <div class="exam-card-title">${SA.esc(exam.title)}</div>
            <div class="exam-card-meta">${SA.esc(SA.faDateFull(exam.date))} · <span class="badge ${exam.type === 'school' ? 'badge-violet' : exam.type === 'monthly' ? 'badge-blue' : 'badge-teal'}">${TYPE_NAMES[exam.type] || 'آزمون'}</span> ${exam.negative ? '<span class="badge badge-amber">نمره منفی</span>' : '<span class="badge badge-muted">بدون نمره منفی</span>'}</div>
          </div>
          <div class="exam-total">
            <b class="${SA.pctClass(p)}" style="background:none;padding:0">${SA.faNum(p, 1)}٪</b>
            <span>درصد کل</span>
          </div>
        </div>
        ${secs.map((sec) => {
          const sp = SA.sectionPercent(sec, exam.negative);
          const w = Math.max(0, Math.min(100, sp));
          return `
            <div class="subj-bar-row">
              <span class="sb-name">${SA.esc(SA.subjectName(sec.subject))}</span>
              <div class="progress ${sp >= 70 ? '' : sp >= 45 ? 'amber' : 'rose'}"><span style="width:${w}%"></span></div>
              <span class="sb-pct ${SA.pctClass(sp)}" style="background:none">${SA.faNum(sp, 1)}٪</span>
            </div>
            <div class="mi-sub" style="font-size:11px;color:var(--muted);padding-right:100px">${sec.topic ? SA.esc(sec.topic) + '، ' : ''}کل ${SA.fa(sec.total)}، صحیح ${SA.fa(sec.correct)}، غلط ${SA.fa(sec.wrong)}، نزده ${SA.fa(sec.blank)}</div>`;
        }).join('')}
        ${linked.length ? `<div class="section-hint" style="margin-top:8px">🔄 ${SA.fa(linked.length)} مبحث از این آزمون به لیست جبران هفته بعد اضافه شد: ${SA.esc(linked.map((b) => SA.subjectName(b.subject)).join('، '))}</div>` : ''}
        <details class="analysis-box" data-analysis="${exam.id}" ${open ? 'open' : ''}>
          <summary>تحلیل آزمون — ثبت دلایل اشتباه هر درس</summary>
          <div style="margin-top:8px">
            ${secs.map((sec) => {
              const sp = SA.sectionPercent(sec, exam.negative);
              const a = (exam.analysis && exam.analysis[sec.subject]) || {};
              return `
                <div class="exam-section" data-analysis-sec="${sec.subject}" data-exam-id="${exam.id}">
                  <div class="exam-section-head">
                    <span class="name">${SA.esc(SA.subjectName(sec.subject))}</span>
                    <span class="pct-pill ${SA.pctClass(sp)}">${SA.faNum(sp, 1)}٪</span>
                  </div>
                  <div class="reason-grid" style="margin-top:0">
                    <div><label>بی‌دقتی</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-reason="careless" value="${Number(a.careless) || 0}"></div>
                    <div><label>ضعف علمی</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-reason="weak" value="${Number(a.weak) || 0}"></div>
                    <div><label>کمبود زمان</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-reason="time" value="${Number(a.time) || 0}"></div>
                    <div><label>شک‌دار</label><input class="input" type="text" inputmode="numeric" dir="ltr" style="text-align:center" data-reason="guess" value="${Number(a.guess) || 0}"></div>
                  </div>
                </div>`;
            }).join('')}
            <div class="section-hint" style="margin-top:10px">درس‌هایی که درصدشان زیر ۵۰٪ است یا دست‌کم یک «ضعف علمی» دارند، خودکار به لیست جبران هفته بعد می‌روند.</div>
          </div>
        </details>
        <div class="form-row" style="margin-top:10px;justify-content:flex-end">
          <button type="button" class="btn btn-sm btn-danger" data-action="del-exam" data-id="${exam.id}">حذف کارنامه</button>
        </div>
      </section>`;
  }

  function guideHTML() {
    const rows = SA.state.settings.subjects.map((s) => ({ s: s, g: GUIDE_BANK[s.id] || { q: 20, time: 25, method: 'تست چهارگزینه‌ای استاندارد با بودجه زمانی برابر آزمون اصلی؛ بعد از آزمون همه گزینه‌ها را تحلیل کن.' } }));
    return `
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>چک‌لیست و راهنمای ساخت آزمون استاندارد</div>
            <div class="card-sub">قبل از هر آزمون خانگی، این جدول را ببین و آزمون را با همین تعداد سؤال و زمان بساز.</div>
          </div>
        </div>
        <div class="table-scroll">
          <table class="guide-table">
            <thead><tr><th>درس</th><th>تعداد سؤال</th><th>زمان استاندارد</th><th>روش ارزیابی</th></tr></thead>
            <tbody>
              ${rows.map(({ s, g }) => `<tr>
                <td>${SA.esc(s.name)}${s.active ? '' : ' <span class="badge badge-muted">غیرفعال</span>'}</td>
                <td>${SA.fa(g.q)} سؤال</td>
                <td>${SA.fa(g.time)} دقیقه</td>
                <td>${SA.esc(g.method)}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="section-hint" style="margin-top:10px">چک‌لیست قبل از آزمون: بودجه زمانی را روی میز بگذار · موبایل را دور کن · پاسخ‌برگ را کامل کن · بعد از آزمون حتماً کارنامه را ثبت و تحلیل کن.</div>
      </section>`;
  }

  SA.views.exams = {
    render() {
      const st = SA.state;
      const exams = st.exams.slice().sort((a, b) => (String(b.date) < String(a.date) ? -1 : String(b.date) > String(a.date) ? 1 : 0));
      const open = !!examDraft();
      return `
        <section class="card">
          <div class="card-head">
            <div>
              <div class="card-title"><span class="dot"></span>کارنامه آزمون‌ها</div>
              <div class="card-sub">${exams.length ? `${SA.fa(exams.length)} آزمون ثبت شده` : 'هنوز آزمونی ثبت نشده است'}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-action="open-exam-form">${open ? 'بستن فرم' : '+ ثبت کارنامه جدید'}</button>
          </div>
          ${open ? '' : `<div class="section-hint">کارنامه آزمون هفتگی یا ماهانه را به تفکیک درس ثبت کن. درصدها خودکار محاسبه می‌شوند و مباحث ضعیف به برنامه جبران هفته بعد می‌روند.</div>`}
        </section>
        ${open ? formHTML() : ''}
        ${exams.length ? exams.map(examCardHTML).join('') : `<div class="card"><div class="empty">هنوز کارنامه‌ای ثبت نشده است.<br>با دکمه «ثبت کارنامه جدید» اولین آزمون را ثبت و تحلیل کن.</div></div>`}
        ${guideHTML()}`;
    },

    after(el) {
      // ذخیره وضعیت باز بودن تحلیل‌ها
      el.addEventListener('toggle', (e) => {
        const det = e.target;
        if (det && det.dataset && det.dataset.analysis) {
          SA.drafts.analysisOpen = SA.drafts.analysisOpen || {};
          SA.drafts.analysisOpen[det.dataset.analysis] = det.open;
        }
      }, true);

      // درصد زنده در فرم ثبت کارنامه
      el.addEventListener('input', (e) => {
        const form = el.querySelector('#examForm');
        if (form && form.contains(e.target)) {
          const row = e.target.closest('.exam-section');
          if (row) {
            const neg = el.querySelector('#exNegative').checked;
            const get = (f) => SA.toNum(row.querySelector(`[data-field="${f}"]`).value);
            const p = SA.sectionPercent({ total: get('total'), correct: get('correct'), wrong: get('wrong'), blank: get('blank') }, neg);
            const pill = row.querySelector('[data-pct]');
            const hasAny = ['total', 'correct', 'wrong', 'blank'].some((f) => row.querySelector(`[data-field="${f}"]`).value !== '');
            pill.textContent = hasAny ? SA.faNum(p, 1) + '٪' : '—';
            pill.className = 'pct-pill ' + (hasAny ? SA.pctClass(p) : '');
          }
        }
      });

      el.addEventListener('change', (e) => {
        const t = e.target;
        if (t.id === 'exType') {
          const neg = el.querySelector('#exNegative');
          neg.checked = t.value !== 'school';
          neg.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (t.id === 'exNegative') {
          const first = el.querySelector('#examForm .exam-section [data-field="total"]');
          if (first) first.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (t.dataset && t.dataset.reason) {
          const secEl = t.closest('[data-analysis-sec]');
          const exam = SA.state.exams.find((x) => x.id === secEl.dataset.examId);
          if (!exam) return;
          exam.analysis = exam.analysis || {};
          const sid = secEl.dataset.analysisSec;
          exam.analysis[sid] = exam.analysis[sid] || { careless: 0, weak: 0, time: 0, guess: 0 };
          exam.analysis[sid][t.dataset.reason] = Math.max(0, Math.round(SA.toNum(t.value)));
          const n = SA.syncExamBacklog(exam);
          SA.save(true);
          SA.drafts.analysisOpen = SA.drafts.analysisOpen || {};
          SA.drafts.analysisOpen[exam.id] = true;
          SA.toast(n ? `تحلیل ذخیره شد؛ ${SA.fa(n)} مبحث در لیست جبران هفته بعد است.` : 'تحلیل ذخیره شد.');
          SA.render();
        }
      });

      el.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const act = btn.dataset.action;
        const st = SA.state;

        if (act === 'open-exam-form') {
          if (examDraft()) { SA.drafts.examForm = null; SA.render(); }
          else { newExamDraft(); SA.render(); }
        } else if (act === 'cancel-exam') {
          SA.drafts.examForm = null;
          SA.render();
        } else if (act === 'save-exam') {
          const form = el.querySelector('#examForm');
          const title = (form.querySelector('#exTitle').value || '').trim();
          const date = form.querySelector('#exDate').value || SA.todayYmd();
          const type = form.querySelector('#exType').value;
          const negative = form.querySelector('#exNegative').checked;
          const sections = [];
          let bad = '';
          form.querySelectorAll('.exam-section').forEach((row) => {
            const sid = row.dataset.sec;
            const val = (f) => Math.max(0, Math.round(SA.toNum(row.querySelector(`[data-field="${f}"]`).value)));
            const topic = row.querySelector('[data-field="topic"]').value.trim();
            let total = val('total');
            const correct = val('correct'), wrong = val('wrong'), blank = val('blank');
            const pure = correct + wrong + blank;
            if (!total && !pure) return;
            if (!total) total = pure;
            if (correct + wrong + blank > total) { bad = `در درس «${SA.subjectName(sid)}» جمع صحیح، غلط و نزده از تعداد کل بیشتر است.`; return; }
            sections.push({ subject: sid, topic, total, correct, wrong, blank });
          });
          if (bad) { SA.toast(bad, 'error'); return; }
          if (!sections.length) { SA.toast('حداقل برای یک درس تعداد سؤال‌ها را وارد کن.', 'error'); return; }
          const exam = {
            id: SA.uid('e'),
            title: title || `${TYPE_NAMES[type] || 'آزمون'} ${SA.faDate(date)}`,
            date, type, negative, sections, analysis: {},
            createdAt: new Date().toISOString()
          };
          st.exams.push(exam);
          st.exams.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
          const n = SA.syncExamBacklog(exam);
          SA.save(true);
          SA.drafts.examForm = null;
          SA.toast(`کارنامه ذخیره شد. درصد کل: ${SA.faNum(SA.examPercent(exam), 1)}٪` + (n ? `، ${SA.fa(n)} مبحث به لیست جبران اضافه شد.` : ''));
          SA.render();
        } else if (act === 'del-exam') {
          const id = btn.dataset.id;
          SA.confirm('حذف کارنامه', 'این کارنامه و کارهای جبرانی خودکارِ آن حذف شود؟', () => {
            SA.state.exams = SA.state.exams.filter((x) => x.id !== id);
            // مبحثی که آزمون دیگری هم هنوز به آن نیاز دارد به همان آزمون منتقل می‌شود
            SA.state.backlog = SA.state.backlog.filter((b) => {
              if (!(b.source === 'exam' && b.examId === id)) return true;
              const heir = !b.done && SA.state.exams.find((x) => (x.sections || []).some((s) =>
                s.subject === b.subject && (String(s.topic || '').trim() || SA.subjectName(s.subject)) === b.topic &&
                (SA.sectionPercent(s, x.negative) < 50 || Number(((x.analysis || {})[s.subject] || {}).weak) > 0)));
              if (!heir) return false;
              b.examId = heir.id; b.examTitle = heir.title;
              return true;
            });
            SA.save(true);
            SA.toast('کارنامه حذف شد.');
            SA.render();
          }, 'حذف');
        }
      });
    }
  };
})();
