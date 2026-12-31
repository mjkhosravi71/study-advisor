/* ================= الگوریتم تولید برنامه هوشمند هفتگی ================= */
(function () {
  'use strict';
  const SA = window.SA;

  const DAY_START = 8 * 60;     // 08:00
  const DAY_END = 21 * 60 + 30; // 21:30
  const GAP = 10;               // فاصله بین دو باکس
  const CLASS_BUF = 15;         // استراحت بعد از کلاس
  const MIN_BOX = 20;
  const RESERVE_SHARE = 0.2;    // سهم جبران و مرور از ظرفیت هفته
  const REVIEW_OFFSETS = [
    { d: 1, label: '۱ روز بعد' },
    { d: 3, label: '۳ روز بعد' },
    { d: 7, label: '۷ روز بعد' },
    { d: 30, label: '۳۰ روز بعد' }
  ];

  /** بازه‌های آزاد هر روز بعد از کسر کلاس‌ها */
  SA.freeIntervals = function (dayIdx, classes) {
    let ivs = [[DAY_START, DAY_END]];
    (classes || [])
      .filter((c) => Number(c.day) === dayIdx)
      .map((c) => [SA.timeToMin(c.start), SA.timeToMin(c.end)])
      .filter((x) => !Number.isNaN(x[0]) && !Number.isNaN(x[1]) && x[1] > x[0])
      .forEach(([cs, ce]) => {
        const blocked = [cs, Math.min(DAY_END, ce + CLASS_BUF)];
        const next = [];
        ivs.forEach(([s, e]) => {
          if (blocked[1] <= s || blocked[0] >= e) { next.push([s, e]); return; }
          if (blocked[0] > s) next.push([s, Math.min(blocked[0], e)]);
          if (blocked[1] < e) next.push([Math.max(blocked[1], s), e]);
        });
        ivs = next;
      });
    return ivs.filter(([s, e]) => e - s >= MIN_BOX);
  };

  SA.generatePlan = function (now) {
    now = now || new Date();
    const st = SA.state;
    const subjects = SA.activeSubjects();
    if (!subjects.length) return { error: 'هیچ درسی فعال نیست. از بخش مشاور و تنظیمات حداقل یک درس را فعال کنید.' };

    const weekStartDate = SA.weekStart(now);
    const wsYmd = SA.ymd(weekStartDate);
    const dates = [];
    for (let i = 0; i < 7; i++) dates.push(SA.addDays(weekStartDate, i));
    const dateStrs = dates.map((d) => SA.ymd(d));

    const free = dates.map((d, i) => SA.freeIntervals(i, st.classes));
    const totalCap = SA.sum(free.map((ivs) => SA.sum(ivs, (iv) => iv[1] - iv[0])));
    if (totalCap < 120) return { error: 'ظرفیت آزاد این هفته خیلی کم است. کلاس‌های ثبت‌شده را بررسی کنید.' };

    // ---------- ۱) باکس‌های اجباری تحلیل آزمون ----------
    const boxes = [];
    const analysisTasks = [];
    const seen = new Set();
    const weekStartMs = weekStartDate.getTime();

    st.exams.forEach((e) => {
      if (!e.date || e.date < dateStrs[0] || e.date > dateStrs[6]) return;
      const d = Math.round((SA.parseYmd(e.date).getTime() - weekStartMs) / 86400000);
      if (d < 0 || d > 6 || seen.has(d)) return;
      seen.add(d);
      analysisTasks.push({ day: d, examName: e.title || 'آزمون', examId: e.id, subject: e.sections && e.sections[0] ? e.sections[0].subject : null });
    });
    st.budgets.forEach((b) => {
      if (b.period !== 'weekly' || b.examDay === null || b.examDay === undefined || b.examDay === '') return;
      const d = Number(b.examDay);
      if (d < 0 || d > 6 || seen.has(d)) return;
      seen.add(d);
      analysisTasks.push({ day: d, examName: 'آزمون هفتگی', examId: null, subject: null });
    });
    analysisTasks.sort((a, b) => a.day - b.day);

    let analysisMin = 0;
    analysisTasks.forEach((task) => {
      const dur = 60;
      let placed = false;
      for (let k = 0; k < 7 && !placed; k++) {
        const dd = (task.day + k) % 7;
        const ivs = free[dd];
        if (!ivs.length) continue;
        if (k === 0) {
          // روز آزمون: پایان روز
          const last = ivs[ivs.length - 1];
          if (last[1] - last[0] >= dur) {
            const start = last[1] - dur;
            boxes.push(makeBox(dd, start, last[1], {
              type: 'analysis',
              title: 'تحلیل آزمون — ' + task.examName,
              topic: 'بررسی کارنامه، دلایل اشتباه و تعیین کارهای جبرانی',
              subject: task.subject || null,
              examId: task.examId || null,
              mandatory: true
            }));
            last[1] = start - GAP;
            placed = true; analysisMin += dur;
          }
        } else {
          // فردای آزمون: اولین فرصت
          const first = ivs[0];
          if (first[1] - first[0] >= dur) {
            const start = first[0];
            boxes.push(makeBox(dd, start, first[0] + dur, {
              type: 'analysis',
              title: 'تحلیل آزمون — ' + task.examName,
              topic: 'بررسی کارنامه، دلایل اشتباه و تعیین کارهای جبرانی',
              subject: task.subject || null,
              examId: task.examId || null,
              mandatory: true
            }));
            first[0] = start + dur + GAP;
            placed = true; analysisMin += dur;
          }
        }
      }
      if (!placed) {
        // اضطراری: روی روز آزمون با تداخل پذیرفته‌شده
        const dd = task.day;
        const start = Math.min(DAY_END - dur, 18 * 60);
        boxes.push(makeBox(dd, start, start + dur, {
          type: 'analysis',
          title: 'تحلیل آزمون — ' + task.examName,
          topic: 'بررسی کارنامه، دلایل اشتباه و تعیین کارهای جبرانی',
          subject: task.subject || null,
          examId: task.examId || null,
          mandatory: true,
          forced: true
        }));
        analysisMin += dur;
      }
    });

    free.forEach((ivs, i) => { free[i] = ivs.filter(([s, e]) => e - s >= MIN_BOX); });
    const remCap = free.map((ivs) => SA.sum(ivs, (iv) => iv[1] - iv[0]));
    const remTotal = SA.sum(remCap);

    // ---------- ۲) سهم ۲۰٪ جبران و مرور ----------
    const reserveTarget = Math.min(remTotal, Math.round(totalCap * RESERVE_SHARE));

    // ---------- ۳) ظرفیت دروس اصلی ----------
    const FILLER_DUR = reserveTarget / 7 >= 75 ? 45 : 30;
    const estReserveBoxes = Math.ceil(reserveTarget / FILLER_DUR);
    const gapOverhead = Math.max(0, (estReserveBoxes + subjects.length * 2 + analysisTasks.length - 7) * GAP);
    const coreAvail = Math.max(0, remTotal - reserveTarget - gapOverhead);
    const n = subjects.length;
    const baseNeed = n * (60 + 45);
    const scale = coreAvail >= baseNeed ? 1 : SA.clamp(coreAvail / baseNeed, 0.35, 1);
    const studyDur = Math.max(25, SA.round5(60 * scale));
    const testDur = Math.max(20, SA.round5(45 * scale));

    const topicCursor = {};
    function nextBudget(subId) {
      const items = st.budgets.filter((b) => b.subject === subId);
      if (!items.length) return null;
      const c = topicCursor[subId] || 0;
      topicCursor[subId] = c + 1;
      return items[c % items.length];
    }
    function studyTask(s) {
      const b = nextBudget(s.id);
      return {
        type: 'study', subject: s.id, title: 'مطالعه آموزشی', duration: studyDur,
        topic: b ? (b.topic || s.name) : 'مطالعه مفهومی ' + s.name,
        tests: 0
      };
    }
    function testTask(s) {
      const b = nextBudget(s.id);
      return {
        type: 'test', subject: s.id, title: 'تست‌زنی زمان‌دار', duration: testDur,
        topic: b ? (b.topic || s.name) : 'تست ترکیبی ' + s.name,
        tests: b && Number(b.tests) > 0 ? Math.round(Number(b.tests)) : 20
      };
    }

    const corePool = [];
    // دور اول: برای هر درس یک باکس مطالعه و یک باکس تست
    subjects.forEach((s) => corePool.push(studyTask(s)));
    subjects.forEach((s) => corePool.push(testTask(s)));
    // دور دوم (در صورت وجود ظرفیت اضافه)
    if (coreAvail > baseNeed * 1.3) {
      const perSub = (coreAvail - baseNeed) / n;
      const eStudy = SA.clamp(SA.round5(perSub * 0.55), 30, 60);
      const eTest = SA.clamp(SA.round5(perSub * 0.45), 20, 45);
      if (eStudy >= 25 && eTest >= 20) {
        subjects.forEach((s) => corePool.push(Object.assign(studyTask(s), { duration: eStudy, round: 2 })));
        subjects.forEach((s) => corePool.push(Object.assign(testTask(s), { duration: eTest, round: 2 })));
      }
    }

    // ---------- ۴) استخر جبران و مرور فاصله‌ای ----------
    const backlogItems = st.backlog
      .filter((b) => !b.done)
      .sort((a, b) => (SA.PRIORITY_ORDER[a.priority] ?? 1) - (SA.PRIORITY_ORDER[b.priority] ?? 1));
    let maxBacklog = Math.floor((reserveTarget * 0.6) / 45);
    if (backlogItems.length && maxBacklog < 1) maxBacklog = 1;
    const backlogTasks = backlogItems.slice(0, maxBacklog).map((b) => ({
      type: 'backlog', subject: b.subject, title: 'جبران عقب‌افتادگی', topic: b.topic,
      duration: 45, tests: 0, priority: b.priority, backlogId: b.id
    }));

    // حذف مرورهای خیلی قدیمی
    const pruneBefore = SA.ymd(SA.addDays(now, -45));
    st.reviewQueue = st.reviewQueue.filter((r) => r.due >= pruneBefore);

    const reviewTasks = [];
    st.reviewQueue
      .filter((r) => r.due >= dateStrs[0] && r.due <= dateStrs[6])
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
      .forEach((r) => reviewTasks.push({
        type: 'review', subject: r.subject, title: 'مرور فاصله‌ای (فاصله ' + (r.interval || '') + ')',
        topic: r.topic, interval: r.interval || '', duration: 30, tests: 0, reviewId: r.id
      }));

    let reserveUsedMin = SA.sum(backlogTasks, (t) => t.duration) + SA.sum(reviewTasks, (t) => t.duration);
    let k = 0;
    while (reserveUsedMin + FILLER_DUR <= reserveTarget && k < 40) {
      const s = subjects[k % n];
      const off = REVIEW_OFFSETS[k % REVIEW_OFFSETS.length];
      reviewTasks.push({
        type: 'review', subject: s.id,
        title: 'مرور فاصله‌ای (فاصله ' + off.label + ')',
        topic: 'مرور سریع مطالب ' + s.name + ' — مطالعه ' + off.label,
        interval: off.label, duration: FILLER_DUR, tests: 0, filler: true
      });
      reserveUsedMin += FILLER_DUR; k++;
    }

    const reservePool = [];
    for (let i = 0; i < Math.max(backlogTasks.length, reviewTasks.length); i++) {
      if (i < backlogTasks.length) reservePool.push(backlogTasks[i]);
      if (i < reviewTasks.length) reservePool.push(reviewTasks[i]);
    }

    // سهم هر روز از جبران/مرور
    const quota = remCap.map((c) => (remTotal > 0 ? Math.round((reserveTarget * c) / remTotal) : 0));

    // ---------- ۵) چیدمان در ظرفیت‌های آزاد ----------
    const placedReviewIds = [];
    const maxBoxesPerDay = 7;
    for (let d = 0; d < 7; d++) {
      let rUsed = 0;
      let count = 0;
      for (const iv of free[d]) {
        let cursor = iv[0];
        let lastEnd = null;
        while (iv[1] - cursor >= MIN_BOX && count < maxBoxesPerDay) {
          // اگر با فاصله ۱۰ دقیقه جا نشد، چسبیده به باکس قبلی هم امتحان می‌شود
          const fits = (t) => cursor + t.duration <= iv[1] || (lastEnd !== null && lastEnd + t.duration <= iv[1]);
          let task = null, pool = null, idx = -1;
          // اولویت: جبران/مرور تا سقف سهم روز (با حاشیه ۱۵ دقیقه)
          if (rUsed < quota[d] && reservePool.length) {
            idx = reservePool.findIndex((t) => fits(t) && rUsed + t.duration <= quota[d] + 15);
            if (idx >= 0) { pool = reservePool; task = reservePool[idx]; }
          }
          if (!task && corePool.length) {
            if (cursor < 12 * 60) {
              idx = corePool.findIndex((t) => SA.subject(t.subject).heavy && fits(t));
            }
            if (idx < 0) idx = corePool.findIndex(fits);
            if (idx >= 0) { pool = corePool; task = corePool[idx]; }
          }
          if (!task && reservePool.length) {
            idx = reservePool.findIndex(fits);
            if (idx >= 0) { pool = reservePool; task = reservePool[idx]; }
          }
          if (!task) break;
          pool.splice(idx, 1);

          const start = cursor + task.duration <= iv[1] ? cursor : lastEnd;
          const end = start + task.duration;
          const boxData = Object.assign({}, task);
          delete boxData.id;
          const box = makeBox(d, start, end, boxData);
          boxes.push(box);
          lastEnd = end;
          cursor = end + GAP;
          count++;
          if (task.type === 'backlog' || task.type === 'review') {
            rUsed += task.duration;
            if (task.reviewId) placedReviewIds.push(task.reviewId);
          }
          if (task.type === 'study' && !task.round) queueReviews(d, task);
        }
      }
    }

    // مرورهای مصرف‌شده از صف حذف می‌شوند
    if (placedReviewIds.length) {
      const set = new Set(placedReviewIds);
      st.reviewQueue = st.reviewQueue.filter((r) => !set.has(r.id));
    }

    // حفظ وضعیت تیک باکس‌های قبلی با کلید یکسان
    const old = (st.plan && st.plan.boxes) || [];
    const doneMap = {};
    old.forEach((b) => { if (b.done) doneMap[[b.date, b.start, b.type, b.subject || ''].join('|')] = b; });
    boxes.forEach((b) => {
      const prev = doneMap[[b.date, b.start, b.type, b.subject || ''].join('|')];
      if (prev) { b.done = true; b.logged = prev.logged || (prev.type === 'test' && prev.tests > 0 ? { date: prev.date, tests: prev.tests } : undefined); }
    });
    boxes.sort((a, b) => a.day - b.day || a.start - b.start);

    function queueReviews(dayIdx, task) {
      const topic = task.topic || ('مباحث ' + SA.subjectName(task.subject));
      REVIEW_OFFSETS.forEach((off) => {
        const due = SA.ymd(SA.addDays(dates[dayIdx], off.d));
        const dup = st.reviewQueue.some((r) => r.subject === task.subject && r.due === due && r.topic === topic);
        if (dup) return;
        st.reviewQueue.push({
          id: SA.uid('r'), subject: task.subject, topic: topic, due: due,
          interval: off.label, createdAt: new Date().toISOString()
        });
      });
    }

    function makeBox(day, start, end, data) {
      return Object.assign({
        id: SA.uid('b'), day: day, date: dateStrs[day], start: start, end: end,
        subject: null, type: 'study', title: '', topic: '', duration: end - start,
        tests: 0, done: false, locked: false, mandatory: false
      }, data, { duration: end - start });
    }

    // ---------- ۶) آمار ----------
    const byType = {};
    boxes.forEach((b) => {
      byType[b.type] = (byType[b.type] || 0) + b.duration;
    });
    const reserveMin = (byType.review || 0) + (byType.backlog || 0);
    const stats = {
      totalCap: totalCap,
      freeMin: remTotal,
      analysisMin: analysisMin,
      reserveMin: reserveMin,
      reserveShare: totalCap > 0 ? (reserveMin / totalCap) * 100 : 0,
      byType: byType,
      daysCovered: new Set(boxes.map((b) => b.day)).size
    };

    const plan = {
      weekStart: wsYmd,
      generatedAt: now.toISOString(),
      boxes: boxes,
      stats: stats
    };
    st.plan = plan;
    SA.save(true);
    return plan;
  };

  /** بررسی پوشش درس‌ها در برنامه فعلی (برای گزارش پس از تولید) */
  SA.planCoverage = function (plan) {
    const out = { missingStudy: [], missingTest: [], subjects: {} };
    if (!plan) return out;
    SA.activeSubjects().forEach((s) => {
      const bs = plan.boxes.filter((b) => b.subject === s.id);
      const study = bs.filter((b) => b.type === 'study').length;
      const test = bs.filter((b) => b.type === 'test').length;
      out.subjects[s.id] = { study, test };
      if (!study) out.missingStudy.push(s.name);
      if (!test) out.missingTest.push(s.name);
    });
    return out;
  };
})();
