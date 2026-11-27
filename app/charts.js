/* Hand-built inline SVG chart helpers. Every function returns an HTML string; nothing is loaded from the network. */
(function () {
  'use strict';
  var JN = (window.JN = window.JN || {});
  var PAL = ['#14284b', '#d9431f', '#3f78a8', '#c89b2c', '#7d8fae', '#3a8a6b', '#8a5a9e', '#9a6b4f'];
  var NAVY = '#14284b', VERM = '#d9431f';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '–';
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }
  function f1(n) { return Math.round(n * 10) / 10; }

  /* Usable chart width in px for the current viewport. wide=true for full-width cards. */
  function width(wide) {
    var vw = window.innerWidth || 1024;
    var inner = Math.min(vw, 1180) - (vw <= 640 ? 32 : 40);
    var w;
    if (vw < 900 || wide) w = inner - 38;
    else w = Math.floor((inner - 20) / 2 - 38);
    return Math.max(260, Math.min(w, 1040));
  }
  function height(w, ratio, lo, hi) { return Math.round(Math.max(lo || 200, Math.min(hi || 320, w * (ratio || 0.55)))); }

  function nice(min, max, n) {
    if (!isFinite(min) || !isFinite(max)) { min = 0; max = 1; }
    if (min === max) { if (min === 0) max = 1; else { max = min > 0 ? min * 1.2 : 0; min = min > 0 ? 0 : min * 1.2; } }
    var span = max - min, step0 = span / (n || 5);
    var mag = Math.pow(10, Math.floor(Math.log(step0) / Math.LN10));
    var norm = step0 / mag;
    var step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    var lo = Math.floor(min / step + 1e-9) * step, hi = Math.ceil(max / step - 1e-9) * step;
    var ticks = [];
    for (var t = lo; t <= hi + step / 2; t += step) ticks.push(Number(t.toFixed(10)));
    var dec = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log(step) / Math.LN10 - 1e-9));
    return { lo: ticks[0], hi: ticks[ticks.length - 1], ticks: ticks, dec: dec };
  }

  function legend(series) {
    if (!series || series.length < 2) return '';
    return '<ul class="legend">' + series.map(function (s, i) {
      return '<li><span class="sw" style="background:' + (s.color || PAL[i % PAL.length]) + '"></span>' + esc(s.name) + '</li>';
    }).join('') + '</ul>';
  }
  function wrap(svg, o, extra) {
    return '<figure class="chart">' + svg + (extra || '') + '</figure>';
  }
  function svgOpen(w, h, label) {
    return '<svg class="svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(label || 'Chart') + '">';
  }
  function unitLabel(o, x, y) {
    return o.unit ? '<text x="' + x + '" y="' + y + '" class="unit">' + esc(o.unit) + '</text>' : '';
  }

  /* ---------- Line chart (numeric x axis from years) ---------- */
  function line(o) {
    var w = o.w || width(o.wide), h = o.h || height(w, 0.5, 210, 300);
    var series = o.series.map(function (s, i) { return { name: s.name, values: s.values, color: s.color || PAL[i % PAL.length], dash: s.dash, fromIdx: s.fromIdx }; });
    var years = o.years, all = [];
    series.forEach(function (s) { s.values.forEach(function (v) { if (v !== null && v !== undefined) all.push(v); }); });
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    if (o.zero !== false && mn > 0 && (o.zero === true || mn < mx * 0.45)) mn = 0;
    if (o.zero === true && mx < 0) mx = 0;
    var sc = nice(mn, mx, 5);
    var dec = o.dec !== undefined && o.dec !== null ? Math.max(sc.dec, 0) : sc.dec;
    var lw = 14 + Math.max.apply(null, sc.ticks.map(function (t) { return num(t, sc.dec).length; })) * 6.4;
    var m = { l: Math.max(34, lw), r: 16, t: o.unit ? 22 : 12, b: 26 };
    var iw = w - m.l - m.r, ih = h - m.t - m.b;
    var x0 = years[0], x1 = years[years.length - 1];
    var X = function (yv) { return m.l + (x1 === x0 ? iw / 2 : (yv - x0) / (x1 - x0) * iw); };
    var Y = function (v) { return m.t + ih - (v - sc.lo) / (sc.hi - sc.lo) * ih; };
    var g = svgOpen(w, h, o.title);
    sc.ticks.forEach(function (t) {
      var y = Y(t);
      g += '<line class="grid' + (t === 0 ? ' zero' : '') + '" x1="' + m.l + '" x2="' + (w - m.r) + '" y1="' + y + '" y2="' + y + '"/>';
      g += '<text class="tick" x="' + (m.l - 6) + '" y="' + (y + 3.5) + '" text-anchor="end">' + num(t, sc.dec) + '</text>';
    });
    // x ticks: thin out to fit
    var maxLabels = Math.max(3, Math.floor(iw / 48)), stepI = Math.ceil(years.length / maxLabels);
    years.forEach(function (yv, i) {
      if (i % stepI !== 0 && i !== years.length - 1) return;
      if (i !== years.length - 1 && years.length - 1 - i < stepI * 0.6) return;
      var anchor = i === 0 ? 'start' : (i === years.length - 1 ? 'end' : 'middle');
      g += '<text class="tick" x="' + X(yv) + '" y="' + (h - 8) + '" text-anchor="' + anchor + '">' + yv + '</text>';
    });
    g += unitLabel(o, m.l, 11);
    if (o.markX !== undefined && o.markX !== null) {
      g += '<line class="mark" x1="' + X(o.markX) + '" x2="' + X(o.markX) + '" y1="' + m.t + '" y2="' + (m.t + ih) + '"/>';
      if (o.markLabel) g += '<text class="tick" x="' + (X(o.markX) + 4) + '" y="' + (m.t + 10) + '">' + esc(o.markLabel) + '</text>';
    }
    series.forEach(function (s, si) {
      var segs = [], cur = [];
      s.values.forEach(function (v, i) {
        if (v === null || v === undefined) { if (cur.length) segs.push(cur); cur = []; } else cur.push([X(years[i]), Y(v)]);
      });
      if (cur.length) segs.push(cur);
      segs.forEach(function (sg) {
        if (o.area && si === 0 && sg.length > 1) {
          g += '<path d="M' + sg[0][0] + ',' + Y(Math.max(sc.lo, 0)) + ' L' + sg.map(function (p) { return p[0] + ',' + p[1]; }).join(' L') +
            ' L' + sg[sg.length - 1][0] + ',' + Y(Math.max(sc.lo, 0)) + ' Z" fill="' + s.color + '" opacity=".1"/>';
        }
        g += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"' +
          (s.dash ? ' stroke-dasharray="6 4"' : '') + ' points="' + sg.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
      });
      var showDots = years.length <= 16;
      s.values.forEach(function (v, i) {
        if (v === null || v === undefined) return;
        var last = i === s.values.length - 1;
        g += '<circle cx="' + X(years[i]).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="' + (showDots || last ? (last ? 4 : 2.8) : 5) + '" fill="' + (last ? s.color : '#fff') + '" stroke="' + s.color + '" stroke-width="1.8"' +
          (showDots || last ? '' : ' opacity="0"') + '><title>' + esc(s.name) + ', ' + years[i] + ': ' + num(v, o.dec !== undefined ? o.dec : sc.dec) + (o.unit ? ' ' + esc(o.unit) : '') + '</title></circle>';
      });
    });
    g += '</svg>';
    return wrap(g, o, legend(series));
  }

  /* ---------- Vertical bar chart (categorical x; grouped when several series) ---------- */
  function bar(o) {
    var w = o.w || width(o.wide), h = o.h || height(w, 0.5, 210, 300);
    var series = o.series.map(function (s, i) { return { name: s.name, values: s.values, color: s.color || PAL[i % PAL.length] }; });
    var labels = o.labels, n = labels.length, all = [0];
    series.forEach(function (s) { s.values.forEach(function (v) { if (v !== null && v !== undefined) all.push(v); }); });
    var sc = nice(Math.min.apply(null, all), Math.max.apply(null, all), 5);
    var lw = 14 + Math.max.apply(null, sc.ticks.map(function (t) { return num(t, sc.dec).length; })) * 6.4;
    var m = { l: Math.max(34, lw), r: 10, t: o.unit ? 22 : 14, b: 26 };
    var iw = w - m.l - m.r, ih = h - m.t - m.b;
    var Y = function (v) { return m.t + ih - (v - sc.lo) / (sc.hi - sc.lo) * ih; };
    var band = iw / n, k = series.length, gw = band * 0.72, bw = gw / k;
    var g = svgOpen(w, h, o.title);
    sc.ticks.forEach(function (t) {
      var y = Y(t);
      g += '<line class="grid' + (t === 0 ? ' zero' : '') + '" x1="' + m.l + '" x2="' + (w - m.r) + '" y1="' + y + '" y2="' + y + '"/>';
      g += '<text class="tick" x="' + (m.l - 6) + '" y="' + (y + 3.5) + '" text-anchor="end">' + num(t, sc.dec) + '</text>';
    });
    g += unitLabel(o, m.l, 11);
    var maxLabels = Math.max(3, Math.floor(iw / 42)), stepI = Math.ceil(n / maxLabels);
    var zeroY = Y(0), vdec = o.dec !== undefined && o.dec !== null ? o.dec : sc.dec;
    labels.forEach(function (lb, i) {
      var cx = m.l + band * i + band / 2;
      if (i % stepI === 0) g += '<text class="tick" x="' + cx + '" y="' + (h - 8) + '" text-anchor="middle">' + esc(lb) + '</text>';
      series.forEach(function (s, si) {
        var v = s.values[i];
        if (v === null || v === undefined) return;
        var x = cx - gw / 2 + bw * si, y = Y(v), top = Math.min(y, zeroY), bh = Math.max(1, Math.abs(y - zeroY));
        var col = (o.negColor && v < 0) ? o.negColor : s.color;
        if (o.highlight !== undefined && o.highlight === i) col = VERM;
        g += '<rect x="' + (x + 0.5).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + Math.max(1, bw - 1).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + col + '"><title>' +
          esc(s.name) + ', ' + esc(lb) + ': ' + num(v, vdec) + (o.unit ? ' ' + esc(o.unit) : '') + '</title></rect>';
        if (k === 1 && n <= 12 && bw > 20) {
          g += '<text class="val" x="' + (x + bw / 2) + '" y="' + (v >= 0 ? top - 4 : top + bh + 11) + '" text-anchor="middle">' + num(v, vdec) + '</text>';
        }
      });
    });
    g += '</svg>';
    return wrap(g, o, legend(series));
  }

  /* ---------- Horizontal bar list ---------- */
  function hbar(o) {
    var w = o.w || width(o.wide), items = o.items, rowH = o.rowH || 27;
    var labelW = o.labelW || Math.min(w * 0.42, Math.max.apply(null, items.map(function (it) { return it.name.length; })) * 6.3 + 8);
    var valW = 56, h = items.length * rowH + 8, mx = Math.max.apply(null, items.map(function (i) { return i.value; }));
    var iw = w - labelW - valW;
    var g = svgOpen(w, h, o.title);
    items.forEach(function (it, i) {
      var y = 4 + i * rowH, bw = Math.max(2, it.value / mx * iw);
      var col = it.color || (o.highlight !== undefined && o.highlight === i ? VERM : (o.color || NAVY));
      var name = it.name, maxChars = Math.floor(labelW / 6.2);
      if (name.length > maxChars) name = name.slice(0, Math.max(3, maxChars - 1)) + '…';
      g += '<text class="lab" x="' + (labelW - 8) + '" y="' + (y + rowH / 2 + 4) + '" text-anchor="end">' + esc(name) + '<title>' + esc(it.name) + '</title></text>';
      g += '<rect x="' + labelW + '" y="' + (y + 3) + '" width="' + bw.toFixed(1) + '" height="' + (rowH - 8) + '" rx="2.5" fill="' + col + '"><title>' + esc(it.name) + ': ' + num(it.value, o.dec) + (o.unit ? ' ' + esc(o.unit) : '') + '</title></rect>';
      g += '<text class="val" x="' + (labelW + bw + 5) + '" y="' + (y + rowH / 2 + 4) + '">' + num(it.value, o.dec) + (o.suffix || '') + '</text>';
    });
    g += '</svg>';
    return wrap(g, o);
  }

  /* ---------- Donut ---------- */
  function donut(o) {
    var items = o.items, total = items.reduce(function (a, b) { return a + b.value; }, 0);
    var size = o.size || Math.min(240, width(false)), r = size / 2 - 6, ri = r * 0.6, c = size / 2, a0 = -Math.PI / 2;
    var g = svgOpen(size, size, o.title);
    items.forEach(function (it, i) {
      var col = it.color || PAL[i % PAL.length], frac = it.value / total, a1 = a0 + frac * Math.PI * 2;
      var title = '<title>' + esc(it.name) + ': ' + num(it.value, o.dec) + (o.suffix || '') + ' (' + f1(frac * 100) + '%)</title>';
      if (frac > 0.9999) {
        g += '<circle cx="' + c + '" cy="' + c + '" r="' + ((r + ri) / 2) + '" fill="none" stroke="' + col + '" stroke-width="' + (r - ri) + '">' + title + '</circle>';
      } else {
        var la = frac > 0.5 ? 1 : 0;
        var p = [c + r * Math.cos(a0), c + r * Math.sin(a0), c + r * Math.cos(a1), c + r * Math.sin(a1), c + ri * Math.cos(a1), c + ri * Math.sin(a1), c + ri * Math.cos(a0), c + ri * Math.sin(a0)];
        g += '<path d="M' + p[0].toFixed(2) + ',' + p[1].toFixed(2) + ' A' + r + ',' + r + ' 0 ' + la + ' 1 ' + p[2].toFixed(2) + ',' + p[3].toFixed(2) +
          ' L' + p[4].toFixed(2) + ',' + p[5].toFixed(2) + ' A' + ri + ',' + ri + ' 0 ' + la + ' 0 ' + p[6].toFixed(2) + ',' + p[7].toFixed(2) + ' Z" fill="' + col + '" stroke="#fff" stroke-width="1.5">' + title + '</path>';
      }
      a0 = a1;
    });
    if (o.center) {
      g += '<text class="donut-v" x="' + c + '" y="' + (c + 2) + '" text-anchor="middle">' + esc(o.center) + '</text>';
      if (o.centerSub) g += '<text class="tick" x="' + c + '" y="' + (c + 18) + '" text-anchor="middle">' + esc(o.centerSub) + '</text>';
    }
    g += '</svg>';
    var lg = '<ul class="legend legend-col">' + items.map(function (it, i) {
      return '<li><span class="sw" style="background:' + (it.color || PAL[i % PAL.length]) + '"></span><span class="lg-n">' + esc(it.name) + '</span><b>' + num(it.value, o.dec) + (o.suffix || '') + '</b></li>';
    }).join('') + '</ul>';
    return '<figure class="chart donut-wrap"><div class="donut-svg">' + g + '</div>' + lg + '</figure>';
  }

  /* ---------- Population pyramid ---------- */
  function pyramid(o) {
    var rows = o.rows, w = o.w || width(o.wide), rh = o.rowH || 15, top = 26, h = rows.length * rh + top + 24;
    var mx = 0; rows.forEach(function (r) { mx = Math.max(mx, r.m, r.f); });
    var sc = nice(0, mx, 4), mid = w / 2, half = mid - 28;
    var S = function (v) { return v / sc.hi * half; };
    var g = svgOpen(w, h, o.title);
    g += '<text class="unit" x="' + (mid - 6) + '" y="12" text-anchor="end" fill="' + NAVY + '">Male</text><text class="unit" x="' + (mid + 6) + '" y="12" text-anchor="start" fill="' + VERM + '">Female</text>';
    sc.ticks.forEach(function (t) {
      [-1, 1].forEach(function (sg) {
        if (t === 0 && sg === 1) return;
        var x = mid + sg * S(t);
        g += '<line class="grid" x1="' + x + '" x2="' + x + '" y1="' + top + '" y2="' + (h - 20) + '"/>';
        g += '<text class="tick" x="' + x + '" y="' + (h - 6) + '" text-anchor="middle">' + num(t, sc.dec) + '</text>';
      });
    });
    rows.slice().reverse().forEach(function (r, i) {
      var y = top + i * rh;
      g += '<rect x="' + (mid - S(r.m)).toFixed(1) + '" y="' + (y + 1) + '" width="' + S(r.m).toFixed(1) + '" height="' + (rh - 2.5) + '" fill="' + NAVY + '"><title>Male ' + esc(r.age) + ': ' + num(r.m, 2) + ' million</title></rect>';
      g += '<rect x="' + mid + '" y="' + (y + 1) + '" width="' + S(r.f).toFixed(1) + '" height="' + (rh - 2.5) + '" fill="' + VERM + '"><title>Female ' + esc(r.age) + ': ' + num(r.f, 2) + ' million</title></rect>';
      if (i % 2 === 0 || rows.length < 12) g += '<text class="age" x="' + mid + '" y="' + (y + rh - 4) + '" text-anchor="middle">' + esc(r.age) + '</text>';
    });
    g += '</svg>';
    return wrap(g, o);
  }

  /* ---------- Stacked bars (optionally normalised to 100 %) ---------- */
  function stacked(o) {
    var w = o.w || width(o.wide), h = o.h || height(w, 0.55, 220, 320);
    var series = o.series.map(function (s, i) { return { name: s.name, values: s.values, color: s.color || PAL[i % PAL.length] }; });
    var labels = o.labels, n = labels.length, totals = labels.map(function (_, i) { return series.reduce(function (a, s) { return a + (s.values[i] || 0); }, 0); });
    var mxT = o.percent ? 100 : Math.max.apply(null, totals), sc = nice(0, mxT, 5);
    var m = { l: 40, r: 8, t: o.unit ? 22 : 12, b: 26 }, iw = w - m.l - m.r, ih = h - m.t - m.b;
    var Y = function (v) { return m.t + ih - v / sc.hi * ih; };
    var band = iw / n, bw = band * 0.7;
    var g = svgOpen(w, h, o.title);
    sc.ticks.forEach(function (t) {
      g += '<line class="grid" x1="' + m.l + '" x2="' + (w - m.r) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text class="tick" x="' + (m.l - 6) + '" y="' + (Y(t) + 3.5) + '" text-anchor="end">' + num(t, sc.dec) + '</text>';
    });
    g += unitLabel(o, m.l, 11);
    var stepI = Math.ceil(n / Math.max(3, Math.floor(iw / 40)));
    labels.forEach(function (lb, i) {
      var x = m.l + band * i + (band - bw) / 2, acc = 0, faded = o.fadeFrom !== undefined && i >= o.fadeFrom;
      series.forEach(function (s) {
        var v = s.values[i] || 0, y1 = Y(acc + v), y0 = Y(acc);
        g += '<rect x="' + x.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, y0 - y1).toFixed(1) + '" fill="' + s.color + '"' + (faded ? ' opacity=".62"' : '') + '><title>' +
          esc(lb) + ', ' + esc(s.name) + ': ' + num(v, o.dec) + (o.percent ? '%' : '') + '</title></rect>';
        acc += v;
      });
      if (i % stepI === 0) g += '<text class="tick" x="' + (x + bw / 2) + '" y="' + (h - 8) + '" text-anchor="middle">' + esc(lb) + '</text>';
    });
    g += '</svg>';
    return wrap(g, o, legend(series.slice().reverse()));
  }

  /* ---------- Sparkline ---------- */
  function spark(values, o) {
    o = o || {};
    var w = 120, h = 34, p = 3, mn = Math.min.apply(null, values), mx = Math.max.apply(null, values);
    if (mn === mx) { mn -= 1; mx += 1; }
    var pts = values.map(function (v, i) {
      return [p + i / Math.max(1, values.length - 1) * (w - 2 * p), h - p - (v - mn) / (mx - mn) * (h - 2 * p)];
    });
    var col = o.color || NAVY, d = pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
    var lp = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<polygon points="' + p + ',' + (h - p) + ' ' + d + ' ' + lp[0].toFixed(1) + ',' + (h - p) + '" fill="' + col + '" opacity=".1"/>' +
      '<polyline points="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + lp[0].toFixed(1) + '" cy="' + lp[1].toFixed(1) + '" r="2.6" fill="' + VERM + '"/></svg>';
  }

  JN.charts = { line: line, bar: bar, hbar: hbar, donut: donut, pyramid: pyramid, stacked: stacked, spark: spark, width: width, PAL: PAL, esc: esc, num: num };
})();
