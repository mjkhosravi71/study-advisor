/* ================= داده نمونه برای تست همه بخش‌ها ================= */
(function () {
  'use strict';
  const SA = window.SA;

  SA.loadSample = function () {
    const st = SA.defaultState();
    const now = new Date();
    const today = SA.todayYmd();
    st.sample = true;
    st.settings.examName = 'آزمون ورودی نمونه';
    st.settings.examDate = SA.ymd(SA.addDays(now, 45));
    st.settings.subjects.forEach((s) => { if (!s.core) s.active = false; });

    // کلاس‌های ثابت: مدرسه شنبه تا چهارشنبه ۸ تا ۱۳، کلاس تقویتی پنجشنبه
    [0, 1, 2, 3, 4].forEach((d) => st.classes.push({ id: SA.uid('c'), title: 'مدرسه', day: d, start: '08:00', end: '13:00' }));
    st.classes.push({ id: SA.uid('c'), title: 'کلاس تقویتی ریاضی', day: 5, start: '16:00', end: '18:00' });

    // بودجه‌بندی آزمون
    [
      ['math', 'weekly', 'فصل ۴: معادله و نامعادله', 3, 40, 4],
      ['science', 'weekly', 'فصل ۵: نیرو و حرکت', 2.5, 30, null],
      ['farsi', 'monthly', 'درس ۷ و ۸: آرایه‌های ادبی', 2, 25, null],
      ['social', 'monthly', 'فصل ۶: قاره آمریکا', 1.5, 20, null],
      ['gifts', 'monthly', 'درس ۶: قیامت', 1, 15, null],
      ['quran', 'monthly', 'مرور آیات درس ۵', 1, 15, null],
      ['arabic', 'monthly', 'ترجمه و قواعد درس ۴', 1.5, 20, null]
    ].forEach((b) => st.budgets.push({ id: SA.uid('g'), subject: b[0], period: b[1], topic: b[2], studyHours: b[3], tests: b[4], examDay: b[5] }));

    // عقب‌افتادگی ۳ ماه گذشته
    const bl = [
      ['math', 'فصل ۲: توان و جذر', 'high'],
      ['science', 'فصل ۳: اتم‌ها و ترکیب‌ها', 'medium'],
      ['arabic', 'قواعد فعل ماضی', 'medium'],
      ['social', 'فصل ۲: آب و هوا', 'low'],
      ['farsi', 'دستور: نقش‌های تبعی', 'high']
    ];
    bl.forEach((b) => st.backlog.push({ id: SA.uid('k'), subject: b[0], topic: b[1], priority: b[2], done: false, source: 'manual', createdAt: today, doneDate: null }));

    // سلامت و مطالعه ۱۴ روز گذشته
    for (let i = 13; i >= 0; i--) {
      const y = SA.ymd(SA.addDays(now, -i));
      const sleep = Math.round((6.5 + Math.sin(i * 1.3) * 1.1 + (i % 3) * 0.25) * 2) / 2;
      st.health[y] = {
        sleep: sleep,
        water: 5 + (i % 4),
        move: i % 2 === 0,
        energy: SA.clamp(Math.round(sleep - 3 + (i % 2)), 1, 5)
      };
      st.studyLog[y] = { minutes: 60 + ((i * 37) % 120), tests: 15 + ((i * 13) % 40) };
    }

    // چهار کارنامه آزمون هفتگی با روند صعودی
    const pctPlan = [
      { math: 34, science: 44, farsi: 56, social: 48, gifts: 62, quran: 66, arabic: 42 },
      { math: 40, science: 48, farsi: 60, social: 54, gifts: 66, quran: 70, arabic: 48 },
      { math: 46, science: 54, farsi: 64, social: 58, gifts: 70, quran: 74, arabic: 52 },
      { math: 52, science: 60, farsi: 68, social: 62, gifts: 76, quran: 80, arabic: 56 }
    ];
    const topics = {
      math: 'فصل ۳: عبارت‌های جبری', science: 'فصل ۴: انرژی', farsi: 'درس ۶: حماسی', social: 'فصل ۵: آسیا',
      gifts: 'درس ۵: معاد', quran: 'آیات درس ۴', arabic: 'ترجمه درس ۳'
    };
    pctPlan.forEach((row, i) => {
      const sections = Object.keys(row).map((sid) => {
        const total = 20;
        const correct = Math.round((total * row[sid]) / 100);
        const blank = i === 3 ? 1 : 2;
        const wrong = Math.max(0, total - correct - blank);
        return { subject: sid, topic: topics[sid], total, correct, wrong, blank };
      });
      const exam = {
        id: SA.uid('e'),
        title: `آزمون آزمایشی ${SA.fa(i + 1)}`,
        date: SA.ymd(SA.addDays(now, -28 + i * 7)),
        type: i === 1 ? 'monthly' : 'weekly',
        negative: true,
        sections,
        analysis: {},
        createdAt: new Date().toISOString()
      };
      if (i === 3) {
        exam.analysis = {
          math: { careless: 2, weak: 4, time: 2, guess: 1 },
          arabic: { careless: 1, weak: 0, time: 3, guess: 2 },
          science: { careless: 3, weak: 1, time: 1, guess: 0 }
        };
      }
      st.exams.push(exam);
    });

    // تولید برنامه هفته جاری روی همین داده‌ها
    SA.state = st;
    st.exams.forEach((e) => SA.syncExamBacklog(e));
    // دو مبحث دستی را بسته‌شده علامت می‌زنیم
    st.backlog.filter((b) => b.source === 'manual').slice(0, 2).forEach((b) => {
      b.done = true;
      b.doneDate = SA.ymd(SA.addDays(now, -1));
    });

    const plan = SA.generatePlan(now);
    if (plan && plan.boxes) {
      // دو باکس امروز را انجام‌شده علامت بزن
      const todayBoxes = plan.boxes.filter((b) => b.date === today).sort((a, b) => a.start - b.start);
      // مقدار پایه نمونه؛ تیک‌ها از مسیر واقعی ثبت می‌شوند تا عددها هماهنگ بمانند
      st.studyLog[today] = { minutes: 95, tests: 38 };
      todayBoxes.slice(0, 2).forEach((b) => { SA.toggleBox(b.id, true); });
    }
    SA.state = st;
    SA.save(true);
  };
})();
