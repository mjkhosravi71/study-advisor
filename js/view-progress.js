/* ================= تب ۴: نمودار پیشرفت ================= */
(function () {
  'use strict';
  const SA = window.SA;

  function progDraft() {
    if (!SA.drafts.progress) SA.drafts.progress = { range: 'daily' };
    return SA.drafts.progress;
  }

  function lastNDays(n) {
    const out = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) out.push(SA.addDays(now, -i));
    return out;
  }

  function emptyCard(title, sub, msg) {
    return `<section class="card chart-card"><div class="chart-head"><div><div class="chart-title">${title}</div><div class="chart-sub">${sub}</div></div></div><div class="empty">${msg}</div></section>`;
  }

  SA.views.progress = {
    render() {
      const st = SA.state;
      const d = progDraft();
      const exams = st.exams.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

      /* ---------- شاخص جبران عقب‌افتادگی ---------- */
      const totalBl = st.backlog.length;
      const doneBl = st.backlog.filter((b) => b.done).length;
      const recPct = totalBl ? Math.round((doneBl / totalBl) * 100) : 0;
      const r = 38, circ = 2 * Math.PI * r;
      const recoveryHTML = `
        <section class="card">
          <div class="card-head">
            <div>
              <div class="card-title"><span class="dot"></span>میزان جبران عقب‌افتادگی ۳ ماه گذشته</div>
              <div class="card-sub">مباحث بسته‌شده از لیست جبران (دستی و خودکار از تحلیل آزمون)</div>
            </div>
          </div>
          <div class="recovery-ring">
            <svg viewBox="0 0 92 92" aria-hidden="true">
              <circle cx="46" cy="46" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="9"></circle>
              <circle cx="46" cy="46" r="${r}" fill="none" stroke="var(--teal)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - recPct / 100)).toFixed(1)}"></circle>
            </svg>
            <div class="recovery-info">
              <b>${SA.fa(recPct)}٪</b>
              <p>${totalBl ? `${SA.fa(doneBl)} از ${SA.fa(totalBl)} مبحث بسته شد` : 'هنوز مبحثی در لیست جبران ثبت نشده است.'}
              ${totalBl ? `<br>${SA.fa(st.backlog.filter((b) => !b.done && b.priority === 'high').length)} مبحث اولویت بالا باقی مانده` : ''}</p>
            </div>
          </div>
        </section>`;

      /* ---------- ۱) روند درصد کل آزمون‌ها ---------- */
      let chart1 = '';
      if (!exams.length) {
        chart1 = emptyCard('روند درصد کل آزمون‌ها', 'درصد کل هر آزمون با نمره منفی یا بدون آن', 'برای دیدن نمودار، از تب «آزمون» کارنامه ثبت کن.');
      } else {
        const labels = exams.map((e) => SA.faDateShort(e.date));
        const values = exams.map((e) => Math.round(SA.examPercent(e) * 10) / 10);
        const series = [{ name: 'درصد کل آزمون', color: SA.CHART_COLORS[0], values }];
        chart1 = `
          <section class="card chart-card">
            <div class="chart-head"><div>
              <div class="chart-title">روند درصد کل آزمون‌ها</div>
              <div class="chart-sub">درصد کل هر آزمون در طول زمان — هرچه بالاتر، بهتر</div>
            </div></div>
            ${SA.charts.line({ labels, series, yMax: 100, yMin: Math.min(0, Math.floor(Math.min(...values) / 10) * 10), unit: '٪', area: true, lastLabel: true, aria: 'نمودار روند درصد کل آزمون‌ها' })}
            ${SA.charts.legend(series)}
          </section>`;
      }

      /* ---------- ۲) پیشرفت به تفکیک درس ---------- */
      let chart2 = '';
      if (!exams.length) {
        chart2 = emptyCard('پیشرفت به تفکیک درس', 'درصد هر درس در آزمون‌های مختلف', 'پس از ثبت حداقل یک کارنامه، نمودار هر درس اینجا رسم می‌شود.');
      } else {
        const labels = exams.map((e) => SA.faDateShort(e.date));
        const subjIds = [];
        exams.forEach((e) => (e.sections || []).forEach((s) => {
          if (!subjIds.includes(s.subject) && SA.sectionPercent(s, e.negative) !== null) subjIds.push(s.subject);
        }));
        // ترتیب: ترتیب دروس فعال
        subjIds.sort((a, b) => {
          const ia = st.settings.subjects.findIndex((x) => x.id === a);
          const ib = st.settings.subjects.findIndex((x) => x.id === b);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        });
        const series = subjIds.map((sid, i) => ({
          name: SA.subjectName(sid),
          color: SA.CHART_COLORS[i % SA.CHART_COLORS.length],
          values: exams.map((e) => {
            const s = (e.sections || []).find((x) => x.subject === sid);
            return s ? Math.round(SA.sectionPercent(s, e.negative) * 10) / 10 : null;
          })
        }));
        chart2 = `
          <section class="card chart-card">
            <div class="chart-head"><div>
              <div class="chart-title">پیشرفت به تفکیک هر درس</div>
              <div class="chart-sub">درصد استاندارد هر درس در آزمون‌های ثبت‌شده</div>
            </div></div>
            ${series.length ? SA.charts.line({ labels, series, yMax: 100, yMin: Math.min(0, Math.floor(Math.min(...series.flatMap((s) => s.values.filter((v) => v !== null))) / 10) * 10), unit: '٪', aria: 'نمودار پیشرفت هر درس' }) : '<div class="empty">درسی در کارنامه‌ها ثبت نشده است.</div>'}
            ${SA.charts.legend(series)}
          </section>`;
      }

      /* ---------- ۳) ساعات مطالعه واقعی و تعداد تست ---------- */
      let chart3 = '';
      const range = d.range === 'weekly' ? 'weekly' : 'daily';
      let labels3 = [], hoursVals = [], testsVals = [], sub3 = '';
      if (range === 'daily') {
        const days = lastNDays(14);
        labels3 = days.map((x) => SA.faDateShort(SA.ymd(x)));
        hoursVals = days.map((x) => Math.round((SA.getLog(SA.ymd(x)).minutes / 60) * 10) / 10);
        testsVals = days.map((x) => SA.getLog(SA.ymd(x)).tests);
        sub3 = '۱۴ روز گذشته — از تایمر پومودورو و باکس‌های تست‌زنی';
      } else {
        const thisWs = SA.weekStart(new Date());
        const weeks = [];
        for (let i = 7; i >= 0; i--) weeks.push(SA.addDays(thisWs, -7 * i));
        labels3 = weeks.map((x) => SA.faDateShort(SA.ymd(x)));
        hoursVals = weeks.map((ws) => {
          let m = 0;
          for (let k = 0; k < 7; k++) m += SA.getLog(SA.ymd(SA.addDays(ws, k))).minutes;
          return Math.round((m / 60) * 10) / 10;
        });
        testsVals = weeks.map((ws) => {
          let t = 0;
          for (let k = 0; k < 7; k++) t += SA.getLog(SA.ymd(SA.addDays(ws, k))).tests;
          return t;
        });
        sub3 = '۸ هفته گذشته — جمع هر هفته';
      }
      const has3 = hoursVals.some((v) => v > 0) || testsVals.some((v) => v > 0);
      if (!has3) {
        chart3 = emptyCard('ساعات مطالعه واقعی و تعداد تست', 'از داده‌های تایمر پومودورو و باکس‌های تست‌زنی', 'هنوز مطالعه‌ای ثبت نشده است. با تایمر پومودورو در تب «امروز» شروع کن.');
      } else {
        const sHours = [{ name: 'ساعت مطالعه', color: SA.CHART_COLORS[0], values: hoursVals }];
        const sTests = [{ name: 'تعداد تست', color: SA.CHART_COLORS[2], values: testsVals }];
        chart3 = `
          <section class="card chart-card">
            <div class="chart-head">
              <div>
                <div class="chart-title">ساعات مطالعه واقعی و تعداد تست</div>
                <div class="chart-sub">${sub3}</div>
              </div>
              <div class="seg" role="group" aria-label="بازه زمانی">
                <button type="button" class="${range === 'daily' ? 'active' : ''}" data-action="range" data-range="daily">روزانه</button>
                <button type="button" class="${range === 'weekly' ? 'active' : ''}" data-action="range" data-range="weekly">هفتگی</button>
              </div>
            </div>
            ${SA.charts.line({ labels: labels3, series: sHours, area: true, lastLabel: true, unit: ' ساعت', decimals: 1, aria: 'نمودار ساعات مطالعه' })}
            ${SA.charts.legend(sHours)}
            <hr class="hr">
            ${SA.charts.line({ labels: labels3, series: sTests, lastLabel: true, unit: ' تست', decimals: 0, aria: 'نمودار تعداد تست' })}
            ${SA.charts.legend(sTests)}
          </section>`;
      }

      /* ---------- ۴) مقایسه خواب و تمرکز ---------- */
      const days14 = lastNDays(14);
      const sleepVals = days14.map((x) => { const h = SA.getHealth(SA.ymd(x)); return h.sleep; });
      const energyVals = days14.map((x) => { const h = SA.getHealth(SA.ymd(x)); return h.energy === null ? null : h.energy * 2; });
      const has4 = sleepVals.some((v) => v !== null) || energyVals.some((v) => v !== null);
      let chart4 = '';
      if (!has4) {
        chart4 = emptyCard('مقایسه خواب و میزان تمرکز', '۱۴ روز گذشته', 'با ثبت روزانه خواب و انرژی در تب «امروز»، ارتباط خواب و تمرکز اینجا نمایش داده می‌شود.');
      } else {
        const labels4 = days14.map((x) => SA.faDateShort(SA.ymd(x)));
        const series4 = [
          { name: 'خواب شب قبل (ساعت)', color: SA.CHART_COLORS[1], values: sleepVals },
          { name: 'انرژی/تمرکز (۱ تا ۵، مقیاس ×۲)', color: SA.CHART_COLORS[0], values: energyVals }
        ];
        chart4 = `
          <section class="card chart-card">
            <div class="chart-head"><div>
              <div class="chart-title">مقایسه خواب و میزان تمرکز</div>
              <div class="chart-sub">۱۴ روز گذشته — خط خواب بر حسب ساعت (۰ تا ۱۰) و خط تمرکز با مقیاس ×۲ (۲ تا ۱۰)</div>
            </div></div>
            ${SA.charts.line({ labels: labels4, series: series4, yMin: 0, yMax: 10, ySteps: 5, decimals: 1, aria: 'نمودار مقایسه خواب و تمرکز' })}
            ${SA.charts.legend(series4)}
          </section>`;
      }

      return `${recoveryHTML}${chart1}${chart2}${chart3}${chart4}`;
    },

    after(el) {
      el.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="range"]');
        if (!btn) return;
        progDraft().range = btn.dataset.range;
        SA.render();
      });
    }
  };
})();
