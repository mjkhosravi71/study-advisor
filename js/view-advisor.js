/* ================= تب ۵: مشاور هوشمند و تنظیمات ================= */
(function () {
  'use strict';
  const SA = window.SA;

  const ADVICE = [
    {
      title: '۱) روش بازیابی فعال (Active Recall)',
      html: `<p>مؤثرترین روش مطالعه، <b>بازیابی</b> است نه دوباره‌خوانی. بعد از خواندن هر بخش:</p>
        <ul>
          <li>کتاب را ببند و در ۲ دقیقه هرچه یادت مانده را روی کاغذ بنویس یا بلند بگو.</li>
          <li>سپس کتاب را باز کن و جاهای جاافتاده را با رنگ متفاوت علامت بزن.</li>
          <li>همان بخش را دوباره بخوان و این بار بدون نگاه کردن، بازگو کن.</li>
          <li>برای هر فصل، چند سؤال از خودت بساز و بعداً از همان‌ها تست بگیر.</li>
        </ul>`
    },
    {
      title: '۲) مرور فاصله‌ای (Spaced Repetition)',
      html: `<p>مغز آنچه را که در فاصله‌های زمانی مرور شود، دیرتر فراموش می‌کند. برنامه‌ساز این اپ، مرورها را خودکار در فاصله‌های زیر می‌گذارد:</p>
        <ul>
          <li><b>۱ روز بعد:</b> مرور سریع همان مبحث (۱۰ تا ۱۵ دقیقه).</li>
          <li><b>۳ روز بعد:</b> حل چند تست از همان مبحث.</li>
          <li><b>۷ روز بعد:</b> بازگویی خلاصه مبحث بدون کتاب.</li>
          <li><b>۳۰ روز بعد:</b> مرور نهایی و تست ترکیبی.</li>
        </ul>
        <p>مبحث‌های سخت‌تر را زودتر و بیشتر مرور کن.</p>`
    },
    {
      title: '۳) روش صحیح تست آموزشی و تست زمان‌دار',
      html: `<ul>
          <li><b>تست آموزشی:</b> بدون فشار زمان و با هدف یادگیری. بعد از هر سؤال، همه گزینه‌ها را بررسی کن و دلیل غلط بودن هر گزینه را بنویس.</li>
          <li><b>تست زمان‌دار:</b> بعد از تسلط نسبی. زمان را دقیقاً مثل آزمون اصلی بگیر (طبق جدول راهنمای آزمون در تب «آزمون»).</li>
          <li>در تست زمان‌دار، سؤال‌های شک‌دار را علامت بزن و اگر وقت کم آمد، رد شو و در دور دوم برگرد.</li>
          <li>پاسخ‌برگ را جدا پر کن تا شبیه آزمون واقعی باشد.</li>
        </ul>`
    },
    {
      title: '۴) نحوه تحلیل کارنامه',
      html: `<p>تحلیل کارنامه از خود آزمون مهم‌تر است. برای هر درس غلط‌ها را در چهار دسته بشمار:</p>
        <ul>
          <li><b>بی‌دقتی:</b> با تندخواندن صورت سؤال، انتقال اشتباه یا شتاب کم می‌شود؛ راه‌حل: خط کشیدن زیر کلمات کلیدی.</li>
          <li><b>ضعف علمی:</b> مبحث را دوباره از کتاب بخوان و در لیست جبران بگذار؛ برنامه‌ساز خودش این کار را می‌کند.</li>
          <li><b>کمبود زمان:</b> تمرین تست زمان‌دار بیشتر با بودجه زمانی هر سؤال.</li>
          <li><b>شک‌دار:</b> یا کامل کن یا رها کن؛ گزینه‌های شبیه‌هم را با دقت مقایسه کن.</li>
        </ul>
        <p>بعد از ثبت تحلیل در تب «آزمون»، درس‌های ضعیف خودکار به لیست جبران هفته بعد می‌روند.</p>`
    },
    {
      title: '۵) مدیریت خواب و جلوگیری از فرسودگی',
      html: `<ul>
          <li>نوجوان‌ها به <b>۸ تا ۹ ساعت خواب شبانه</b> نیاز دارند؛ کمتر از ۶٫۵ ساعت یعنی تمرکز و حافظه روز بعد افت می‌کند.</li>
          <li>جلسه‌های ۴۵ تا ۵۰ دقیقه‌ای با ۱۰ دقیقه استراحت بهتر از مطالعه پیوسته چندساعته است.</li>
          <li>هر هفته یک نیم‌روز کامل استراحت بگذار؛ استراحت بخشی از برنامه است، نه تنبلی.</li>
          <li>نشانه‌های فرسودگی: بی‌حوصلگی مداوم، افت شدید درصدها، بی‌خوابی و خستگی صبحگاهی. اگر دیدی، حجم برنامه را ۲۰٪ کم کن و خواب را جدی بگیر.</li>
          <li>قبل از خواب، ۳۰ دقیقه موبایل را کنار بگذار.</li>
        </ul>`
    },
    {
      title: '۶) مدیریت زمان در جلسه آزمون',
      html: `<ul>
          <li>اول کل برگه را یک نگاه بکن و سؤال‌های آسان را اول جواب بده.</li>
          <li>برای هر سؤال یک سقف زمانی بگذار؛ اگر گذشت، علامت بزن و رد شو.</li>
          <li>در تست‌های با نمره منفی، پاسخ‌های کاملاً حدسی را نزن.</li>
          <li>۱۰ دقیقه آخر را برای بازبینی و انتقال نزده‌ها نگه دار.</li>
        </ul>`
    }
  ];

  function adviceHTML() {
    return `
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>راهنمای افزایش بازدهی آزمون ورودی</div>
            <div class="card-sub">تکنیک‌های علمی و عملی — روی هر عنوان بزن تا باز شود</div>
          </div>
        </div>
        ${ADVICE.map((a, i) => `
          <details class="advice-item" ${i === 0 ? 'open' : ''}>
            <summary>${SA.esc(a.title)}</summary>
            <div class="advice-body">${a.html}</div>
          </details>`).join('')}
      </section>`;
  }

  function countdownHTML() {
    const st = SA.state;
    const days = SA.daysBetween(SA.todayYmd(), st.settings.examDate);
    let big, label;
    if (days > 0) { big = SA.fa(days); label = 'روز تا ' + (st.settings.examName || 'آزمون هدف'); }
    else if (days === 0) { big = '۰'; label = 'امروز روز آزمون است. موفق باشی!'; }
    else { big = SA.fa(Math.abs(days)); label = 'روز از آزمون هدف گذشته است. تاریخ را در تنظیمات به‌روز کن.'; }
    return `
      <section class="card hero-card">
        <div class="hero-date">شمارش معکوس</div>
        <div class="countdown-big"><b>${big}</b><span>${SA.esc(label)}</span></div>
        <div class="card-sub" style="margin-top:4px">تاریخ آزمون هدف: ${SA.esc(SA.faDateFull(st.settings.examDate))}</div>
      </section>`;
  }

  function subjectsHTML() {
    const st = SA.state;
    return `
      <div>
        ${st.settings.subjects.map((s) => `
          <div class="subject-row">
            <label class="sr-main">
              <input type="checkbox" data-action="toggle-subject" data-id="${s.id}" ${s.active ? 'checked' : ''}>
              <span>${SA.esc(s.name)}</span>
              ${s.heavy ? '<span class="badge badge-amber">سنگین</span>' : ''}
              ${s.core ? '' : '<span class="badge badge-muted">اختیاری</span>'}
            </label>
            ${s.core ? '' : `<button type="button" class="btn btn-sm btn-danger" data-action="del-subject" data-id="${s.id}">حذف</button>`}
          </div>`).join('')}
      </div>
      <div class="form-row">
        <div class="field" style="flex:1"><input class="input" id="newSubjectName" type="text" placeholder="نام درس جدید (مثلاً تفکر و سبک زندگی)" maxlength="40"></div>
        <button type="button" class="btn btn-primary" data-action="add-subject">افزودن درس</button>
      </div>
      <div class="section-hint">حداقل ۷ درس اصلی کنکور/آزمون ورودی همیشه فعال‌اند. درس‌های «استعداد تحلیلی» و «زبان انگلیسی» اختیاری‌اند و می‌توانی درس دلخواه اضافه کنی.</div>`;
  }

  function settingsHTML() {
    const st = SA.state;
    return `
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>تنظیمات</div>
            <div class="card-sub">همه چیز روی همین دستگاه و به‌صورت آفلاین ذخیره می‌شود</div>
          </div>
        </div>
        <div class="form-grid">
          <div class="field"><label for="setExamName">نام آزمون هدف</label><input class="input" id="setExamName" type="text" value="${SA.esc(st.settings.examName)}" maxlength="50"></div>
          <div class="field"><label for="setExamDate">تاریخ آزمون هدف</label><input class="input" id="setExamDate" type="date" value="${SA.esc(st.settings.examDate)}"><div class="section-hint date-jalali" id="setExamDateJalali">معادل شمسی: ${SA.esc(SA.faDateJalali(st.settings.examDate))}</div></div>
        </div>
        <div class="setting-row">
          <div><div class="sr-label">حالت نمایش</div><div class="sr-sub">تیره برای مطالعه شبانه، روشن برای روز</div></div>
          <div class="seg" role="group" aria-label="حالت نمایش">
            <button type="button" class="${st.settings.theme !== 'light' ? 'active' : ''}" data-action="theme" data-theme="dark">تیره</button>
            <button type="button" class="${st.settings.theme === 'light' ? 'active' : ''}" data-action="theme" data-theme="light">روشن</button>
          </div>
        </div>
        <div class="setting-row">
          <div><div class="sr-label">پومودورو پیش‌فرض</div><div class="sr-sub">طول جلسه تمرکز / استراحت</div></div>
          <select class="input" id="setPomodoro" style="width:auto;min-width:120px">
            <option value="45-10" ${st.settings.pomodoro === '45-10' ? 'selected' : ''}>۴۵ / ۱۰ دقیقه</option>
            <option value="50-15" ${st.settings.pomodoro === '50-15' ? 'selected' : ''}>۵۰ / ۱۵ دقیقه</option>
            <option value="75-15" ${st.settings.pomodoro === '75-15' ? 'selected' : ''}>۷۵ / ۱۵ دقیقه</option>
          </select>
        </div>
      </section>
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>لیست دروس</div>
            <div class="card-sub">درس‌های فعال در برنامه هفتگی و کارنامه قرار می‌گیرند</div>
          </div>
        </div>
        ${subjectsHTML()}
      </section>`;
  }

  const SOCIAL = [
    { name: 'تلگرام — پشتیبانی و سفارش', handle: '@khosravi3030mina', url: 'https://t.me/khosravi3030mina',
      icon: '<path d="M21 4L2.7 11.1c-.8.3-.8 1.4 0 1.7l4.4 1.5 1.7 5c.2.6 1 .7 1.4.3l2.5-2.4 4.5 3.3c.7.5 1.6.1 1.8-.7L22 5.4c.2-.9-.7-1.7-1-1.4z"/><path d="M7.1 14.3L18 7.2"/>' },
    { name: 'اینستاگرام', handle: '@khosravi.mina_bird', url: 'https://www.instagram.com/khosravi.mina_bird/',
      icon: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>' },
    { name: 'کانال تلگرام', handle: '@khosraviEAAI', url: 'https://t.me/khosraviEAAI',
      icon: '<path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>' }
  ];

  function creatorHTML() {
    return `
      <section class="card creator-card" id="creatorCard">
        <div class="creator-head">
          <div class="creator-avatar" aria-hidden="true">مخ</div>
          <div>
            <div class="card-title"><span class="dot"></span>طراحی، ساخت و پشتیبانی</div>
            <div class="creator-name">محمدجواد خسروی</div>
          </div>
        </div>
        <p class="creator-desc">ساخت اپلیکیشن‌های آموزشی، برنامه‌ریز درسی و ابزارهای هوشمند تحت وب و موبایل (قابل نصب روی آیفون و اندروید). برای پشتیبانی یا سفارش برنامه اختصاصی پیام دهید:</p>
        <div class="creator-links">
          ${SOCIAL.map((s) => `
            <a class="creator-link" href="${s.url}" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s.icon}</svg>
              <span class="cl-text"><b>${SA.esc(s.name)}</b><small><span dir="ltr">${SA.esc(s.handle)}</span></small></span>
              <span class="cl-arrow" aria-hidden="true">↖</span>
            </a>`).join('')}
        </div>
      </section>`;
  }

  function dataHTML() {
    const st = SA.state;
    return `
      <section class="card">
        <div class="card-head">
          <div>
            <div class="card-title"><span class="dot"></span>پشتیبان‌گیری و داده‌ها</div>
            <div class="card-sub">داده‌ها فقط روی مرورگر همین دستگاه ذخیره می‌شوند. قبل از پاک کردن مرورگر، پشتیبان بگیر.</div>
          </div>
        </div>
        <div class="form-row">
          <button type="button" class="btn btn-primary" data-action="export-json">⬇ خروجی پشتیبان JSON</button>
          <button type="button" class="btn" data-action="import-json">⬆ بازیابی از JSON</button>
          <input type="file" id="importFile" accept="application/json,.json" hidden>
        </div>
        <hr class="hr">
        <div class="form-row">
          <button type="button" class="btn" data-action="load-sample">بارگذاری داده نمونه</button>
          ${st.sample ? `<button type="button" class="btn btn-danger" data-action="clear-sample">پاک کردن داده نمونه</button>` : ''}
        </div>
        <div class="section-hint" style="margin-top:8px">داده نمونه شامل کلاس‌ها، بودجه‌بندی، عقب‌افتادگی، ۴ کارنامه، سلامت ۱۴ روز و برنامه هفته جاری است تا همه بخش‌ها را امتحان کنی.</div>
        <hr class="hr">
        <button type="button" class="btn btn-danger btn-block" data-action="reset-data">ریست کامل داده‌ها</button>
      </section>`;
  }

  function exportJSON() {
    const data = JSON.stringify(SA.state, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `study-advisor-backup-${SA.todayYmd()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
    SA.toast('فایل پشتیبان ساخته شد.');
  }

  function importJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || (!parsed.settings && !parsed.health && !parsed.exams)) throw new Error('bad');
        SA.state = SA.normalize(parsed);
        if (!SA.state.settings.examDate) SA.state.settings.examDate = SA.ymd(SA.addDays(new Date(), 120));
        SA.save(true);
        if (SA.pomodoro) { SA.pomodoro.mode = null; SA.pomodoro.running = false; if (SA.pomodoro.timer) { clearInterval(SA.pomodoro.timer); SA.pomodoro.timer = null; } }
        SA.render();
        SA.toast('پشتیبان با موفقیت بازیابی شد.');
      } catch (err) {
        SA.toast('فایل JSON معتبر نیست.', 'error');
      }
    };
    reader.onerror = () => SA.toast('خواندن فایل ممکن نشد.', 'error');
    reader.readAsText(file);
  }

  function resetData(msg) {
    SA.confirm('ریست کامل داده‌ها', msg || 'همه برنامه‌ها، کارنامه‌ها، سلامت و تنظیمات پاک می‌شوند و برنامه به حالت اولیه برمی‌گردد. مطمئنی؟', () => {
      SA.state = SA.defaultState();
      SA.save(true);
      SA.drafts = {};
      if (SA.pomodoro) { SA.pomodoro.mode = null; SA.pomodoro.running = false; if (SA.pomodoro.timer) { clearInterval(SA.pomodoro.timer); SA.pomodoro.timer = null; } }
      SA.render();
      SA.toast('داده‌ها پاک شدند.');
    }, 'بله، پاک کن');
  }

  SA.views.advisor = {
    render() {
      return `${countdownHTML()}${adviceHTML()}${settingsHTML()}${dataHTML()}${creatorHTML()}
        <div class="section-hint" style="text-align:center;padding:0 10px">مشاور هوشمند درسی · نسخه ۱٫۱، کاملاً آفلاین</div>`;
    },

    after(el) {
      el.addEventListener('input', (e) => {
        if (e.target.id === 'setExamDate' && e.target.value) {
          const out = el.querySelector('#setExamDateJalali');
          if (out) out.textContent = 'معادل شمسی: ' + SA.faDateJalali(e.target.value);
        }
      });

      el.addEventListener('change', (e) => {
        const t = e.target;
        const st = SA.state;
        if (t.id === 'setExamName') {
          st.settings.examName = t.value.trim() || 'آزمون هدف';
          SA.save(true);
          SA.render();
        } else if (t.id === 'setExamDate') {
          if (!t.value) { SA.toast('تاریخ نامعتبر است.', 'error'); return; }
          st.settings.examDate = t.value;
          SA.save(true);
          SA.toast('تاریخ آزمون هدف به‌روز شد.');
          SA.render();
        } else if (t.id === 'setPomodoro') {
          st.settings.pomodoro = t.value;
          SA.save(true);
          if (SA.pomodoro && !SA.pomodoro.running) SA.pomodoro.mode = null;
          SA.toast('پومودورو پیش‌فرض تغییر کرد.');
        } else if (t.dataset.action === 'toggle-subject') {
          const s = st.settings.subjects.find((x) => x.id === t.dataset.id);
          if (s) { s.active = t.checked; SA.save(true); SA.render(); }
        } else if (t.id === 'importFile') {
          importJSON(t.files && t.files[0]);
          t.value = '';
        }
      });

      el.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const act = btn.dataset.action;
        const st = SA.state;
        if (act === 'theme') {
          st.settings.theme = btn.dataset.theme;
          SA.save(true);
          SA.render();
        } else if (act === 'add-subject') {
          const inp = el.querySelector('#newSubjectName');
          const name = (inp.value || '').trim();
          if (!name) { SA.toast('نام درس را وارد کن.', 'error'); return; }
          if (st.settings.subjects.some((s) => s.name === name)) { SA.toast('این درس قبلاً در لیست است.', 'error'); return; }
          st.settings.subjects.push({ id: SA.uid('sub'), name: name, active: true, core: false, heavy: false });
          SA.save(true);
          SA.toast('درس اضافه شد.');
          SA.render();
        } else if (act === 'del-subject') {
          st.settings.subjects = st.settings.subjects.filter((s) => s.id !== btn.dataset.id || s.core);
          SA.save(true);
          SA.render();
        } else if (act === 'export-json') {
          exportJSON();
        } else if (act === 'import-json') {
          const f = el.querySelector('#importFile');
          if (f) f.click();
        } else if (act === 'load-sample') {
          SA.confirm('بارگذاری داده نمونه', 'داده‌های فعلی با داده نمونه جایگزین می‌شوند. ادامه می‌دهی؟', () => {
            SA.loadSample();
            SA.drafts = {};
            SA.toast('داده نمونه بارگذاری شد. همه بخش‌ها را ببین!');
            SA.go('today');
          }, 'بارگذاری');
        } else if (act === 'clear-sample') {
          resetData('داده نمونه و همه داده‌های فعلی پاک می‌شوند و برنامه به حالت اولیه برمی‌گردد. ادامه می‌دهی؟');
        } else if (act === 'reset-data') {
          resetData();
        }
      });
    }
  };
})();
