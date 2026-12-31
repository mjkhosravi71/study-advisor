/* ================= نمودارهای خطی SVG — کاملاً آفلاین ================= */
(function () {
  'use strict';
  const SA = window.SA;
  SA.charts = SA.charts || {};

  SA.CHART_COLORS = ['#2dd4bf', '#60a5fa', '#fbbf24', '#f472b6', '#a78bfa', '#34d399', '#fb923c', '#f87171', '#38bdf8', '#e879f9'];
  const COLORS = SA.CHART_COLORS;

  function niceMax(v) {
    if (!(v > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / p;
    const nf = f <= 1 ? 1 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10;
    return nf * p;
  }

  function fmtTick(v) {
    if (Math.abs(v) >= 10 || Number.isInteger(v)) return SA.fa(Math.round(v));
    return SA.faNum(v, 1);
  }

  /**
   * ساخت نمودار شکسته (Line Chart)
   * opts: { labels:[], series:[{name, color, values:[number|null]}], yMax?, yMin?, ySteps?, height?, unit? }
   */
  SA.charts.line = function (o) {
    const W = 360, H = o.height || 210;
    const labels = (o.labels || []).map(String);
    const series = (o.series || [])
      .map((s, i) => Object.assign({}, s, { color: s.color || COLORS[i % COLORS.length] }))
      .filter((s) => (s.values || []).some((v) => v !== null && v !== undefined && !Number.isNaN(Number(v))));
    if (!labels.length || !series.length) return '';

    let maxVal = -Infinity, minVal = Infinity;
    series.forEach((s) => s.values.forEach((v) => {
      if (v === null || v === undefined || Number.isNaN(Number(v))) return;
      v = Number(v);
      if (v > maxVal) maxVal = v;
      if (v < minVal) minVal = v;
    }));
    const yMin = o.yMin !== undefined ? o.yMin : Math.min(0, Math.floor(minVal));
    const yMax = o.yMax !== undefined ? o.yMax : niceMax(maxVal);
    const steps = o.ySteps || 4;
    const PL = 32, PR = 12, PT = 14, PB = 26;
    const pw = W - PL - PR, ph = H - PT - PB;
    const n = labels.length;
    const x = (i) => (n === 1 ? PL + pw / 2 : PL + (i * pw) / (n - 1));
    const y = (v) => PT + ph - ((v - yMin) / (yMax - yMin || 1)) * ph;

    let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${SA.esc(o.aria || 'نمودار خطی')}" preserveAspectRatio="xMidYMid meet">`;

    // خطوط شبکه و محور عمودی
    for (let t = 0; t <= steps; t++) {
      const v = yMin + ((yMax - yMin) * t) / steps;
      const yy = y(v);
      svg += `<line x1="${PL}" y1="${yy.toFixed(1)}" x2="${W - PR}" y2="${yy.toFixed(1)}" stroke="currentColor" stroke-opacity="${t === 0 ? 0.28 : 0.1}" stroke-width="1"/>`;
      svg += `<text x="${PL - 5}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="currentColor" fill-opacity="0.6">${fmtTick(v)}</text>`;
    }
    // برچسب‌های محور افقی
    const step = Math.max(1, Math.ceil(n / 6));
    const lastRegular = Math.floor((n - 1) / step) * step;
    labels.forEach((lab, i) => {
      const isLast = i === n - 1;
      if (i % step !== 0 && !isLast) return;
      // برچسب آخر فقط وقتی نمایش داده می‌شود که با برچسب قبلی تداخل نداشته باشد
      if (isLast && n > 1 && i % step !== 0 && (i - lastRegular) < step * 0.7) return;
      const xx = x(i);
      const anchor = n === 1 ? 'middle' : i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle';
      svg += `<text x="${xx.toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" font-size="9.5" fill="currentColor" fill-opacity="0.6">${SA.esc(lab)}</text>`;
    });

    // سری‌ها
    series.forEach((s, si) => {
      const segs = [];
      let cur = [];
      s.values.forEach((v, i) => {
        const val = v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v);
        if (val === null) { if (cur.length) { segs.push(cur); cur = []; } return; }
        cur.push({ x: x(i), y: y(val), v: val, i });
      });
      if (cur.length) segs.push(cur);

      segs.forEach((seg) => {
        if (seg.length > 1) {
          const pts = seg.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
          svg += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
          if (o.area && series.length === 1) {
            const base = (PT + ph).toFixed(1);
            const areaPts = `${seg[0].x.toFixed(1)},${base} ${pts} ${seg[seg.length - 1].x.toFixed(1)},${base}`;
            svg += `<polygon points="${areaPts}" fill="${s.color}" fill-opacity="0.12"/>`;
          }
        }
      });
      segs.forEach((seg) => seg.forEach((p) => {
        svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${si === 0 ? 3.2 : 2.8}" fill="${s.color}" stroke="var(--surface, #0d2132)" stroke-width="1.2"><title>${SA.esc(s.name)} — ${SA.esc(labels[p.i])}: ${SA.esc(SA.faNum(p.v, o.decimals === undefined ? 1 : o.decimals))}${SA.esc(o.unit || '')}</title></circle>`;
      }));
      // مقدار آخرین نقطه
      if (o.lastLabel && segs.length) {
        const last = segs[segs.length - 1];
        const p = last[last.length - 1];
        svg += `<text x="${Math.min(W - PR - 2, p.x + 4).toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="${s.color}">${SA.esc(SA.faNum(p.v, o.decimals === undefined ? 1 : o.decimals))}${SA.esc(o.unit || '')}</text>`;
      }
    });

    svg += '</svg>';
    return svg;
  };

  SA.charts.legend = function (series) {
    return `<div class="chart-legend">${series.map((s, i) => `<span><i style="background:${s.color || COLORS[i % COLORS.length]}"></i>${SA.esc(s.name)}</span>`).join('')}</div>`;
  };
})();
