/* One render function per route. Each route returns an HTML string; an optional mount() wires up interactive controls. */
(function () {
  'use strict';
  var JN = window.JN, C = JN.charts, D = JN.DATA, ds = JN.ds, last = JN.last;
  var esc = C.esc, num = C.num;
  var AP = '<span class="approx" title="Rounded or approximate value">≈</span>';
  var yr = function (y) { return '<span class="yr">' + y + '</span>'; };
  var NAVY = '#14284b', VERM = '#d9431f', BLUE = '#3f78a8', GOLD = '#c89b2c';

  /* ---------- building blocks ---------- */
  function pageHead(kicker, title, lead) {
    return '<div class="page-head"><p class="kicker">' + esc(kicker) + '</p><h1>' + esc(title) + '</h1><p class="lead">' + lead + '</p></div>';
  }
  function card(o) {
    return '<section class="card ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '><header class="card-h"><h3>' + o.title + '</h3>' +
      (o.ref ? '<span class="chip">' + o.ref + '</span>' : '') + '</header>' +
      (o.sub ? '<p class="sub">' + o.sub + '</p>' : '') + '<div class="card-b">' + o.body + '</div>' +
      (o.src || o.more ? '<footer class="src">' + (o.src ? '<span>Source: ' + o.src + '</span>' : '') + (o.more ? '<a class="more" href="#/explorer?d=' + o.more + '">Explore data →</a>' : '') + '</footer>' : '') + '</section>';
  }
  function stat(o) {
    return '<div class="stat"><div class="stat-l">' + o.label + '</div><div class="stat-v">' + o.value + (o.approx ? AP : '') + '</div><div class="stat-y">' + yr(o.year) +
      (o.note ? ' <span class="stat-n">' + o.note + '</span>' : '') + '</div></div>';
  }
  function stats(list) { return '<div class="stats">' + list.map(stat).join('') + '</div>'; }
  function grid2(a) { return '<div class="grid2">' + a.join('') + '</div>'; }
  function section(title, body, id) { return '<h2 class="sec-h"' + (id ? ' id="' + id + '"' : '') + '>' + title + '</h2>' + body; }
  function span(d) { return d.years[0] + '–' + d.years[d.years.length - 1]; }
  function dsSeries(d, from) { return d.series.map(function (s) { return { name: s.name, values: s.values }; }); }
  function dsLine(id, o) {
    var d = ds(id);
    return C.line(Object.assign({ years: d.years, series: dsSeries(d), unit: d.unit, dec: d.dec, title: d.title }, o || {}));
  }
  function dsBar(id, o) {
    var d = ds(id);
    return C.bar(Object.assign({ labels: d.years.map(String), series: dsSeries(d), unit: d.unit, dec: d.dec, title: d.title }, o || {}));
  }
  function dsCard(id, chart, o) {
    var d = ds(id); o = o || {};
    return card({ id: o.id, cls: o.cls, title: o.title || d.title, ref: o.ref || span(d), sub: o.sub, body: chart + (d.approx ? '<p class="note">' + AP + ' ' + esc(d.note || 'Rounded or approximate values.') + '</p>' : ''), src: d.source, more: id });
  }
  function listTable(head, rows, cls) {
    return '<div class="tbl-wrap"><table class="tbl ' + (cls || '') + '"><thead><tr>' + head.map(function (h, i) { return '<th scope="col"' + (h.n ? ' class="n"' : '') + '>' + (h.t || h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return (i === 0 ? '<th scope="row">' : '<td' + (head[i] && head[i].n ? ' class="n"' : '') + '>') + c + (i === 0 ? '</th>' : '</td>'); }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div>';
  }
  function link(path, text, a) { return '<a href="#' + path + (a ? '?a=' + a : '') + '">' + text + '</a>'; }
  function sum(arr) { return arr.reduce(function (a, b) { return a + b; }, 0); }

  var P = D.prefectures, TOTAL_POP = sum(P.map(function (p) { return p.pop; })), TOTAL_AREA = sum(P.map(function (p) { return p.area; }));
  var fmtPop = function (n) { return num(n); };

  /* ---------- 1. Overview ---------- */
  var KPIS = [
    { label: 'Population', ds: 'pop-est', fmt: function (v) { return num(v, 2) + '<small>m</small>'; }, approx: true, pct: true, route: '/population', a: 'c-pyramid' },
    { label: 'Aged 65 and over', ds: 'elderly', fmt: function (v) { return num(v, 1) + '<small>%</small>'; }, approx: true, du: 'pt', dd: 1, good: 'down', route: '/population', a: 'c-age' },
    { label: 'Life expectancy at birth', ds: 'life-exp', fmt: function (v) { return num(v, 1) + '<small>yrs</small>'; }, approx: true, du: 'yr', dd: 1, good: 'up', route: '/health', a: 'c-le' },
    { label: 'Total fertility rate', ds: 'tfr', fmt: function (v) { return num(v, 2); }, du: '', dd: 2, good: 'up', route: '/population', a: 'c-tfr' },
    { label: 'Births', ds: 'births', fmt: function (v) { return num(v) + '<small>k</small>'; }, approx: true, pct: true, good: 'up', route: '/population', a: 'c-births' },
    { label: 'Nominal GDP', ds: 'gdp-nominal', fmt: function (v) { return '¥' + num(v) + '<small>tn</small>'; }, approx: true, pct: true, good: 'up', route: '/economy', a: 'c-gdp' },
    { label: 'Real GDP growth', ds: 'gdp-growth', fmt: function (v) { return num(v, 1) + '<small>%</small>'; }, approx: true, du: 'pt', dd: 1, good: 'up', route: '/economy', a: 'c-gdp' },
    { label: 'Consumer inflation', ds: 'cpi', fmt: function (v) { return num(v, 1) + '<small>%</small>'; }, approx: true, du: 'pt', dd: 1, good: null, route: '/economy', a: 'c-inflation' },
    { label: 'Unemployment rate', ds: 'unemployment', fmt: function (v) { return num(v, 1) + '<small>%</small>'; }, du: 'pt', dd: 1, good: 'down', route: '/labour', a: 'c-unemp' },
    { label: 'Trade balance', ds: 'trade-balance', fmt: function (v) { return (v < 0 ? '−' : '+') + '¥' + num(Math.abs(v), 1) + '<small>tn</small>'; }, approx: true, du: 'tn', dd: 1, good: 'up', route: '/economy', a: 'c-trade' },
    { label: 'Minimum wage (avg.)', ds: 'min-wage', fmt: function (v) { return '¥' + num(v) + '<small>/hr</small>'; }, du: 'yen', dd: 0, good: 'up', route: '/labour', a: 'c-minwage' },
    { label: 'Shunto average pay rise', ds: 'shunto', fmt: function (v) { return num(v, 2) + '<small>%</small>'; }, approx: true, du: 'pt', dd: 2, good: 'up', route: '/labour', a: 'c-shunto' }
  ];
  function kpiCard(k) {
    var d = ds(k.ds), L = last(k.ds, 0), vals = d.series[0].values.slice(-10);
    var diff = L.value - L.prev, dir = Math.abs(diff) < 1e-9 ? 0 : (diff > 0 ? 1 : -1);
    var arrow = dir > 0 ? '▲' : dir < 0 ? '▼' : '▶';
    var tone = (k.good === null || k.good === undefined || dir === 0) ? 'flat' : (((dir > 0) === (k.good === 'up')) ? 'good' : 'bad');
    var dt;
    if (k.pct) dt = (diff >= 0 ? '+' : '−') + num(Math.abs(diff / L.prev * 100), 1) + '%';
    else dt = (diff >= 0 ? '+' : '−') + num(Math.abs(diff), k.dd) + (k.du ? ' ' + k.du : '');
    return '<a class="kpi" href="#' + k.route + '?a=' + k.a + '" aria-label="' + esc(k.label) + ' ' + L.year + '. Open details."><span class="kpi-l">' + k.label + '</span>' +
      '<span class="kpi-v">' + k.fmt(L.value) + (k.approx ? AP : '') + '</span>' + '<span class="kpi-y">' + yr(L.year) + '</span>' +
      '<span class="kpi-s">' + C.spark(vals, { color: NAVY }) + '</span>' +
      '<span class="kpi-t t-' + tone + '"><span class="arr" aria-hidden="true">' + arrow + '</span> ' + dt + ' <em>vs ' + L.prevYear + '</em></span></a>';
  }
  function featured(name, why) {
    var p = P.filter(function (x) { return x.name === name; })[0];
    return '<a class="feat" href="#/regions?q=' + encodeURIComponent(p.name) + '"><span class="feat-n">' + p.name + '</span><span class="feat-w">' + why + '</span>' +
      '<span class="feat-g"><span><b>' + num(p.pop / 1e6, 2) + 'm</b> people ' + yr(2020) + '</span><span><b>' + num(p.density) + '</b> per km²' + AP + '</span><span><b>' + num(p.area) + '</b> km²' + AP + '</span></span></a>';
  }
  function viewOverview() {
    var cen = ds('pop-census'), prj = ds('projection');
    var years = cen.years.concat([2030, 2040, 2050, 2060, 2070]);
    var cs = years.map(function (y) { var i = cen.years.indexOf(y); return i < 0 ? null : cen.series[0].values[i]; });
    var ps = years.map(function (y) { var i = prj.years.indexOf(y); return i < 0 ? null : prj.series[0].values[i]; });
    var vw = window.innerWidth, trendW = vw >= 900 ? Math.floor((Math.min(vw, 1180) - 40 - 20) * 2 / 3 - 38) : C.width(true);
    var trend = C.line({ w: trendW, years: years, series: [{ name: 'Census', values: cs, color: NAVY }, { name: 'IPSS projection (medium)', values: ps, color: VERM, dash: true }], unit: 'million people', dec: 1, title: 'Population 1920 to 2070', markX: 2020, markLabel: '2020', area: true });
    var donut = C.donut({ title: 'Population by age group, 2020', items: [{ name: 'Aged 0–14', value: 11.9 }, { name: 'Aged 15–64', value: 59.5 }, { name: 'Aged 65+', value: 28.6 }], dec: 1, suffix: '%', center: '126.15m', centerSub: '2020 census' });
    var bL = last('births'), dL = last('deaths'), nat = bL.value - dL.value;
    var tokyo = P.filter(function (p) { return p.name === 'Tokyo'; })[0];
    var le = last('life-exp', 2), lm = last('life-exp', 1);
    var hl = [
      { t: 'Natural decrease', b: 'About <b>' + num(bL.value) + ' thousand births</b> against <b>' + num(dL.value) + ' thousand deaths</b> ' + yr(bL.year) + ' left a natural decline of roughly ' + num(Math.abs(nat)) + ' thousand' + AP + '.', r: '/population', a: 'c-births' },
      { t: 'Capital concentration', b: 'Tokyo holds <b>' + num(tokyo.pop / TOTAL_POP * 100, 1) + '%</b> of residents on <b>0.6%</b> of the land' + AP + ' ' + yr(2020) + '.', r: '/regions', a: 'c-table' },
      { t: 'Pay finally outpaces prices', b: 'Shunto delivered <b>5.10%</b> in ' + yr(2024) + ' and <b>5.25%</b> in ' + yr(2025) + ', against consumer inflation of 2.7% in 2024' + AP + '.', r: '/labour', a: 'c-shunto' },
      { t: 'Trade deficit narrowing', b: 'The goods trade balance improved from <b>−¥20.3 trillion</b> ' + yr(2022) + ' to <b>−¥5.3 trillion</b> ' + yr(2024) + AP + '.', r: '/economy', a: 'c-trade' },
      { t: 'Among the longest-lived', b: 'Women can expect <b>' + num(le.value, 1) + ' years</b> and men <b>' + num(lm.value, 1) + ' years</b> ' + yr(le.year) + AP + '.', r: '/health', a: 'c-le' },
      { t: 'Shorter working years', b: 'Annual hours per worker fell from <b>1,821</b> ' + yr(2000) + ' to <b>1,611</b> ' + yr(2023) + AP + '.', r: '/labour', a: 'c-hours' }
    ];
    var guide = [
      ['/population', 'Population', 'Pyramid, births and deaths, fertility, projection to 2070, households.'],
      ['/economy', 'Economy', 'GDP, inflation, sector shares, trade partners and products.'],
      ['/labour', 'Labour', 'Unemployment, wages, Shunto, minimum wage, working hours.'],
      ['/regions', 'Regions', 'All 47 prefectures: filter, sort and compare.'],
      ['/health', 'Health and Life', 'Life expectancy, causes of death, hospitals and spending.'],
      ['/explorer', 'Data Explorer', 'Pick a dataset, chart it, set the years, download CSV.']
    ];
    return '<section class="hero"><div class="hero-t"><p class="kicker light">Independent statistics portal</p><h1>Japan in Numbers</h1>' +
      '<p class="lead">A clear, offline-ready look at the people, economy, work, regions and health of Japan, built from published official figures. Every number carries its reference year.</p>' +
      '<div class="hero-nums"><div><b>126.15m</b><span>2020 Census population</span></div><div><b>≈123.8m</b><span>2024 estimate</span></div><div><b>≈84.1</b><span>Life expectancy, years (2024)</span></div><div><b>2.5%</b><span>Unemployment (2024)</span></div></div>' +
      '<div class="hero-cta"><a class="btn btn-verm" href="#/explorer">Open the Data Explorer</a><a class="btn btn-ghost" href="#/about">Sources and method</a></div></div>' +
      '<svg class="hero-art" viewBox="0 0 220 220" aria-hidden="true" focusable="false"><circle cx="110" cy="110" r="64" fill="#d9431f"/>' +
      '<g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"><circle cx="110" cy="110" r="84"/><circle cx="110" cy="110" r="102"/></g>' +
      '<g fill="#fff" opacity=".9"><rect x="40" y="160" width="14" height="30"/><rect x="60" y="145" width="14" height="45"/><rect x="80" y="125" width="14" height="65"/><rect x="100" y="110" width="14" height="80"/><rect x="120" y="135" width="14" height="55"/><rect x="140" y="150" width="14" height="40"/><rect x="160" y="165" width="14" height="25"/></g></svg></section>' +
      section('Headline indicators', '<p class="muted sec-sub">Latest available year for each indicator, with the change from the previous observation. Select a card for the full chart.</p><div class="kpi-grid">' + KPIS.map(kpiCard).join('') + '</div>', 'headline') +
      section('Population at a glance', grid2([
        card({ title: 'Population, 1920 to 2070', ref: '1920–2070', cls: 'span-2', body: trend + '<p class="note">' + AP + ' Census counts to 2020; projection is the IPSS 2023 medium variant, which reaches about 87 million in 2070.</p>', src: 'Statistics Bureau of Japan (Census); IPSS (projection)', more: 'pop-census' }),
        card({ title: 'Age structure, 2020', ref: '2020', body: donut + '<p class="note">Aged 65+ reached 28.6% at the 2020 Census and about 29.3%' + AP + ' in 2024.</p>', src: 'Statistics Bureau of Japan, 2020 Population Census' })
      ]).replace('class="grid2"', 'class="grid2 g-trend"'), 'population-glance') +
      section('Featured prefectures', '<div class="feat-grid">' + featured('Tokyo', 'Largest population and the densest prefecture') + featured('Osaka', 'Second-largest metropolitan economy') + featured('Hokkaido', 'Largest by area, a fifth of the national land') + featured('Okinawa', 'Highest fertility and a young age profile') + '</div>', 'featured') +
      section('Highlights', '<div class="hl-grid">' + hl.map(function (h) { return '<a class="hl" href="#' + h.r + '?a=' + h.a + '"><h3>' + h.t + '</h3><p>' + h.b + '</p><span class="more">See the data →</span></a>'; }).join('') + '</div>', 'highlights') +
      section('Explore by theme', '<div class="guide-grid">' + guide.map(function (g) { return '<a class="guide" href="#' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span></a>'; }).join('') + '</div>', 'guide');
  }

  /* ---------- 2. Population ---------- */
  function viewPopulation() {
    var nat = last('births').value - last('deaths').value, a = D.ageShares, i20 = a.years.indexOf(2020), i70 = a.years.indexOf(2070);
    var dep20 = (a.young[i20] + a.old[i20]) / a.working[i20] * 100, dep70 = (a.young[i70] + a.old[i70]) / a.working[i70] * 100;
    var births = C.line({ years: ds('births').years, series: [{ name: 'Births', values: ds('births').series[0].values, color: NAVY }, { name: 'Deaths', values: ds('deaths').series[0].values, color: VERM }], unit: 'thousand', dec: 0, title: 'Births and deaths', wide: false });
    var stack = C.stacked({ labels: a.years.map(String), fadeFrom: a.firstProjection, percent: true, dec: 1, unit: '% of population', title: 'Age structure',
      series: [{ name: 'Aged 0–14', values: a.young, color: GOLD }, { name: 'Aged 15–64', values: a.working, color: BLUE }, { name: 'Aged 65+', values: a.old, color: NAVY }] });
    var projRows = a.years.slice(i20).map(function (y, k) {
      var j = i20 + k;
      return ['<b>' + y + '</b>' + (y > 2020 ? AP : ''), num(ds('projection').series[0].values[k], 2), num(a.young[j], 1) + '%', num(a.working[j], 1) + '%', num(a.old[j], 1) + '%', num((a.young[j] + a.old[j]) / a.working[j] * 100, 0)];
    });
    return pageHead('Population', 'People of Japan', 'Size, age, births and deaths, and the households people live in. The 2020 Census counted 126.15 million; the 2024 estimate is about 123.8 million' + AP + '.') +
      stats([
        { label: 'Census population', value: '126.15m', year: 2020 },
        { label: 'Estimated population', value: '123.8m', year: 2024, approx: true },
        { label: 'Population density', value: num(TOTAL_POP / TOTAL_AREA, 0) + '/km²', year: 2020, approx: true },
        { label: 'Aged 65+', value: '29.3%', year: 2024, approx: true },
        { label: 'Natural change', value: '−' + num(Math.abs(nat)) + 'k', year: 2024, approx: true },
        { label: 'Total fertility rate', value: '1.15', year: 2024 }
      ]) +
      grid2([
        card({ id: 'c-pyramid', title: 'Population pyramid', ref: '2020', sub: 'Million people by sex and 5-year age group. The 1947–49 baby boomers and their children are the two bulges.', body: C.pyramid({ rows: D.pyramid, title: 'Population pyramid 2020' }) + '<p class="note">' + AP + ' Age bands rounded and scaled to census totals: 61.35m men, 64.80m women.</p>', src: 'Statistics Bureau of Japan, 2020 Population Census' }),
        card({ id: 'c-births', title: 'Births versus deaths', ref: '1950–2024', sub: 'Deaths overtook births in 2005 and the gap has widened every year since 2019.', body: births + '<p class="note">' + AP + ' 2024 figures are preliminary: ≈687k births, ≈1,606k deaths, a natural decrease of ≈' + num(Math.abs(nat)) + 'k.</p>', src: 'MHLW, Vital Statistics', more: 'births' }),
        dsCard('tfr', dsLine('tfr', { dec: 2, zero: true }), { id: 'c-tfr', sub: 'The rate peaked above 2 in the early 1970s and reached a record low of 1.15 in 2024.' }),
        card({ id: 'c-age', title: 'Age structure, 1950 to 2070', ref: '1950–2070', sub: 'Share of the population by broad age group; faded bars are projections.', body: stack, src: 'Statistics Bureau of Japan (Census); IPSS (projection)', more: 'elderly' })
      ]) +
      section('Projection to 2070', card({ id: 'c-proj', cls: 'wide', title: 'Population projection, medium variant', ref: '2020–2070', sub: 'The IPSS 2023 projection sees the population falling below 100 million in the 2050s and to about 87 million' + AP + ' by 2070, with people aged 65+ near 39% of the total.',
        body: '<div class="split">' + dsLine('projection', { wide: false, dec: 1, zero: true }) + listTable([{ t: 'Year' }, { t: 'Total (m)', n: 1 }, { t: '0–14', n: 1 }, { t: '15–64', n: 1 }, { t: '65+', n: 1 }, { t: 'Dependency ratio', n: 1 }], projRows) + '</div>' +
          '<p class="note">' + AP + ' Dependency ratio (people aged 0–14 and 65+ per 100 aged 15–64) rises from ' + num(dep20, 0) + ' in ' + yr(2020) + ' to about ' + num(dep70, 0) + ' in ' + yr(2070) + '.</p>', src: 'IPSS, Population Projections for Japan (2023 revision)', more: 'projection' }), 'projection') +
      section('Households and family', stats([
        { label: 'Average household size', value: '2.21', year: 2020 },
        { label: 'Private households', value: '55.7m', year: 2020, approx: true },
        { label: 'One-person households', value: '38.0%', year: 2020, approx: true },
        { label: 'Marriages', value: '485k', year: 2024, approx: true },
        { label: 'Average age at first marriage', value: '31.1 / 29.7', year: 2023, approx: true, note: 'men / women' },
        { label: 'Never married by age 50', value: '28.3% / 17.8%', year: 2020, approx: true, note: 'men / women' }
      ]) + grid2([
        dsCard('hh-size', dsLine('hh-size', { dec: 2, zero: true }), { id: 'c-house', sub: 'Households have shrunk from more than four people to barely over two.' }),
        dsCard('single-hh', dsBar('single-hh', { dec: 1, highlight: 5 }), { sub: 'More than one household in three is now a single person.' }),
        dsCard('marriages', dsBar('marriages', { dec: 0, highlight: 12 }), { sub: 'Marriages fell by about a third between 2000 and 2024.' }),
        card({ title: 'Family indicators', ref: '2020–2023', body: listTable(['Indicator', { t: 'Value', n: 1 }, { t: 'Year', n: 1 }], [
          ['Mean age at first marriage, men', '31.1' + AP, '2023'], ['Mean age at first marriage, women', '29.7' + AP, '2023'], ['Divorces', '≈184k', '2023'],
          ['Private households', '≈55.7 million', '2020'], ['Persons per household', '2.21', '2020'], ['Total fertility rate', '1.15', '2024']]), src: 'MHLW, Vital Statistics; Statistics Bureau of Japan, Population Census' })
      ]), 'households');
  }

  /* ---------- 3. Economy ---------- */
  function viewEconomy() {
    var tb = ds('trade-balance'), ex = ds('exports'), im = ds('imports');
    var trade = C.line({ years: ex.years, series: [{ name: 'Exports', values: ex.series[0].values, color: NAVY }, { name: 'Imports', values: im.series[0].values, color: VERM }], unit: 'trillion yen', dec: 1, title: 'Exports and imports' });
    var balance = C.bar({ labels: tb.years.map(String), series: [{ name: 'Trade balance', values: tb.series[0].values, color: NAVY }], negColor: VERM, unit: 'trillion yen', dec: 1, title: 'Trade balance' });
    var sectorItems = D.sectors.map(function (s) { return { name: s.name, value: s.value }; });
    var sectorChart = C.donut({ title: 'Sector shares of value added', items: sectorItems, dec: 1, suffix: '%', center: '73%', centerSub: 'services' });
    return pageHead('Economy', 'Output, prices and trade', 'The world\'s fourth-largest economy by nominal GDP in US dollars' + AP + ', after a decade of low inflation that ended in 2022.') +
      stats([
        { label: 'Nominal GDP', value: '¥609tn', year: 2024, approx: true },
        { label: 'GDP in US dollars', value: '$4.03tn', year: 2024, approx: true },
        { label: 'Real GDP growth', value: '0.1%', year: 2024, approx: true },
        { label: 'Consumer inflation', value: '2.7%', year: 2024, approx: true },
        { label: 'Goods trade balance', value: '−¥5.3tn', year: 2024, approx: true },
        { label: 'BOJ policy rate', value: '0.5%', year: 2025, approx: true, note: 'from January' }
      ]) +
      grid2([
        dsCard('gdp-nominal', dsBar('gdp-nominal', { highlight: 9 }), { id: 'c-gdp', title: 'GDP size', sub: 'Nominal GDP, trillion yen. It passed ¥600 trillion for the first time in 2024.' }),
        dsCard('gdp-growth', dsBar('gdp-growth', { dec: 1, negColor: VERM }), { title: 'GDP growth', sub: 'Real GDP, annual change. 2020 was the pandemic contraction.' }),
        dsCard('gdp-usd', dsLine('gdp-usd', { dec: 2, zero: true, area: true }), { sub: 'The weak yen cut the dollar value of GDP after 2021.' }),
        dsCard('cpi', dsLine('cpi', { dec: 1 }), { id: 'c-inflation', title: 'Inflation', sub: 'Annual CPI. Prices were flat for two decades before 2022.' })
      ]) +
      section('Sector shares', grid2([
        card({ id: 'c-sectors', title: 'Share of value added by industry', ref: 'FY2022', sub: 'Services make up roughly 73% of output, manufacturing about 21%.' , body: sectorChart + '<p class="note">' + AP + ' Shares rounded; shown for fiscal year 2022.</p>', src: 'Cabinet Office, National Accounts' }),
        card({ id: 'c-bojrate', title: 'Policy rate milestones', ref: '2016–2025', sub: 'The Bank of Japan\'s short-term policy interest rate.', body: listTable(['Date', { t: 'Rate', n: 1 }, 'Change'], [
          ['Jan 2016', '−0.1%', 'Negative interest rate introduced'], ['Mar 2024', '0 to 0.1%', 'Negative rate ended'], ['Jul 2024', '≈0.25%', 'Raised'], ['Jan 2025', '≈0.5%', 'Raised']]) + '<p class="note">' + AP + ' Rates rounded; check the Bank of Japan for the latest decision.</p>', src: 'Bank of Japan' })
      ]), 'sectors') +
      section('Trade', grid2([
        card({ id: 'c-trade', title: 'Exports and imports', ref: '2015–2024', sub: 'Goods, customs basis. Energy import costs and a weak yen drove the 2022 deficit.', body: trade + '<p class="note">' + AP + ' ' + esc(ex.note || 'Rounded to ¥0.1 trillion.') + ' Rounded to ¥0.1 trillion.</p>', src: ex.source, more: 'exports' }),
        card({ title: 'Trade balance', ref: '2015–2024', sub: 'Exports minus imports; vermilion bars are deficits.', body: balance, src: tb.source, more: 'trade-balance' })
      ]), 'trade') +
      section('Partners and products', grid2([
        card({ id: 'c-partners', title: 'Export partners', ref: '2024', sub: 'Share of total exports.', body: C.hbar({ items: D.exportPartners, dec: 1, suffix: '%', highlight: 0, title: 'Export partners' }) + '<p class="note">' + AP + ' Rounded shares, customs basis.</p>', src: 'Ministry of Finance, Trade Statistics' }),
        card({ title: 'Import partners', ref: '2024', sub: 'Share of total imports.', body: C.hbar({ items: D.importPartners, dec: 1, suffix: '%', highlight: 0, title: 'Import partners' }) + '<p class="note">' + AP + ' Rounded shares, customs basis.</p>', src: 'Ministry of Finance, Trade Statistics' }),
        card({ id: 'c-products', title: 'Main export products', ref: '2024', sub: 'Selected product groups, share of total exports.', body: C.hbar({ items: D.exportProducts, dec: 1, suffix: '%', labelW: 150, title: 'Export products' }) + '<p class="note">' + AP + ' Groupings simplified from customs commodity classes.</p>', src: 'Ministry of Finance, Trade Statistics' }),
        card({ title: 'Main import products', ref: '2024', sub: 'Selected product groups, share of total imports.', body: C.hbar({ items: D.importProducts, dec: 1, suffix: '%', labelW: 150, color: VERM, title: 'Import products' }) + '<p class="note">' + AP + ' Groupings simplified from customs commodity classes.</p>', src: 'Ministry of Finance, Trade Statistics' })
      ]), 'partners');
  }

  /* ---------- 4. Labour ---------- */
  function viewLabour() {
    var hrs = C.hbar({ items: D.hoursCompare.map(function (h) { return { name: h.name, value: h.value, color: h.name === 'Japan' ? VERM : (h.name === 'OECD average' ? GOLD : NAVY) }; }), dec: 0, title: 'Annual hours worked, 2023', labelW: 100 });
    return pageHead('Labour', 'Work, pay and hours', 'Unemployment is among the lowest in the OECD, and the 2023–2025 Shunto rounds delivered the biggest pay rises in more than thirty years' + AP + '.') +
      stats([
        { label: 'Unemployment rate', value: '2.5%', year: 2024 },
        { label: 'Employed persons', value: '67.8m', year: 2024, approx: true },
        { label: 'Shunto average rise', value: '5.25%', year: 2025, approx: true },
        { label: 'Minimum wage (avg.)', value: '¥1,121/hr', year: 2025 },
        { label: 'Hours worked per worker', value: '1,611', year: 2023, approx: true },
        { label: 'Non-regular employees', value: '37.0%', year: 2024, approx: true, note: 'of employees' }
      ]) +
      grid2([
        dsCard('unemployment', dsLine('unemployment', { dec: 1, zero: true, area: true }), { id: 'c-unemp', sub: 'Annual average. Down from 5.1% in 2010 to 2.5% in 2024.' }),
        card({ id: 'c-industry', title: 'Employment by industry', ref: '2024', sub: 'Million employed persons.', body: C.hbar({ items: D.industries, dec: 1, highlight: 0, labelW: 150, title: 'Employment by industry' }) + '<p class="note">' + AP + ' Rounded to 0.1 million; industries grouped.</p>', src: 'Statistics Bureau of Japan, Labour Force Survey' }),
        dsCard('wages', dsLine('wages', { dec: 1, zero: false }), { id: 'c-wages', sub: 'Thousand yen a month. 2024 saw the sharpest rise in decades.' }),
        dsCard('employed', dsBar('employed', { dec: 2, highlight: 9 }), { sub: 'Employment keeps growing even as the population shrinks, driven by women and older workers.' })
      ]) +
      section('Shunto and minimum wage', grid2([
        dsCard('shunto', dsBar('shunto', { dec: 2, highlight: 10 }), { id: 'c-shunto', sub: 'Average pay rise agreed in the spring negotiations, Rengo final tally. Base-up alone was about 3.7% in 2024 and 2025' + AP + '.' }),
        dsCard('min-wage', dsLine('min-wage', { dec: 0, area: true }), { id: 'c-minwage', sub: 'National weighted average, effective each autumn. The government\'s target is ¥1,500 by 2029.' }),
        card({ title: 'Minimum wage by prefecture', ref: '2024', sub: 'Highest and lowest, yen per hour (selection of ten).', body: C.hbar({ items: D.minWagePref, dec: 0, highlight: 0, title: 'Minimum wage by prefecture' }) + '<p class="note">' + AP + ' Rounded; local rates are revised each October.</p>', src: 'MHLW, minimum wage revisions' }),
        card({ title: 'Paid leave and pay form', ref: '2023–2024', body: listTable(['Indicator', { t: 'Value', n: 1 }, { t: 'Year', n: 1 }], [
          ['Paid leave taken', '65.3%' + AP, '2023'], ['Non-regular share of employees', '37.0%' + AP, '2024'], ['Employed persons', '≈67.8 million', '2024'], ['Unemployment rate', '2.5%', '2024']]), src: 'MHLW; Statistics Bureau of Japan' })
      ]), 'pay') +
      section('Working hours', grid2([
        dsCard('hours', dsLine('hours', { dec: 0, zero: false }), { id: 'c-hours', sub: 'Annual hours per worker, OECD basis.' }),
        card({ title: 'Hours worked in international comparison', ref: '2023', sub: 'Annual hours per worker. Japan is now below the OECD average.', body: hrs + '<p class="note">' + AP + ' Rounded.</p>', src: 'OECD, Hours worked' })
      ]), 'hours');
  }

  /* ---------- 5. Regions ---------- */
  var RS = { q: '', region: 'All', key: 'code', dir: 1 };
  function regionSummary() {
    return D.regionNames.map(function (r) {
      var ps = P.filter(function (p) { return p.region === r; }), pop = sum(ps.map(function (p) { return p.pop; })), area = sum(ps.map(function (p) { return p.area; }));
      return { name: r, n: ps.length, pop: pop, area: area, dens: pop / area, share: pop / TOTAL_POP * 100 };
    });
  }
  function viewRegions(params) {
    if (params && params.get('q') !== null) { RS.q = params.get('q'); RS.region = 'All'; }
    var rs = regionSummary();
    var top = P.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 10);
    var dens = P.slice().sort(function (a, b) { return b.density - a.density; }).slice(0, 10);
    var sparse = P.slice().sort(function (a, b) { return a.density - b.density; }).slice(0, 10);
    var maxShare = Math.max.apply(null, rs.map(function (r) { return r.share; }));
    var cards = rs.map(function (r) {
      return '<a class="rcard" href="#/regions?a=c-table" data-region="' + esc(r.name) + '"><b>' + r.name + '</b><span class="rbar"><i style="width:' + (r.share / maxShare * 100).toFixed(0) + '%"></i></span>' +
        '<span class="rg"><span><em>Population</em>' + num(r.pop / 1e6, 2) + 'm</span><span><em>Share</em>' + num(r.share, 1) + '%</span><span><em>Area</em>' + num(r.area) + ' km²</span><span><em>Density</em>' + num(r.dens) + '/km²</span></span>' +
        '<span class="rn">' + r.n + ' prefecture' + (r.n > 1 ? 's' : '') + '</span></a>';
    }).join('');
    var mk = function (arr, key, d, sfx, color) { return C.hbar({ items: arr.map(function (p) { return { name: p.name, value: key === 'pop' ? p.pop / 1e6 : p.density }; }), dec: d, suffix: sfx, color: color, highlight: color ? undefined : 0, title: 'Top ten prefectures' }); };
    return pageHead('Regions', '47 prefectures', 'Population from the 2020 Census (' + num(TOTAL_POP) + ' people across the 47 prefectures), land area from the Geospatial Information Authority, and density computed from the two' + AP + '.') +
      section('Region summary', '<div class="rcards">' + cards + '</div>', 'c-regions') +
      grid2([
        card({ id: 'c-top', title: 'Ten most populous prefectures', ref: '2020', sub: 'Million people. Tokyo, Kanagawa, Osaka, Aichi and Saitama hold over a third of the country.', body: mk(top, 'pop', 2, 'm') + '', src: 'Statistics Bureau of Japan, 2020 Population Census (e-Stat)' }),
        card({ title: 'Ten densest prefectures', ref: '2020', sub: 'People per square kilometre' + AP + '.', body: mk(dens, 'dens', 0, '', VERM), src: 'Computed from Census population and GSI land area' }),
        card({ title: 'Ten least dense prefectures', ref: '2020', sub: 'People per square kilometre' + AP + '. Hokkaido has the most land but few people per km².', body: mk(sparse, 'dens', 0, '', BLUE), src: 'Computed from Census population and GSI land area' })
      ]) +
      section('All prefectures', card({ id: 'c-table', cls: 'wide', title: 'Prefecture table', ref: '2020', sub: 'Filter by name, capital or region and sort by any column. Area is rounded' + AP + '.', body:
        '<div class="controls"><label class="fld">Filter<input id="r-q" type="search" placeholder="Name, capital or region" value="' + esc(RS.q) + '" autocomplete="off"></label>' +
        '<label class="fld">Region<select id="r-region"><option>All</option>' + D.regionNames.map(function (r) { return '<option' + (RS.region === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld">Sort by<select id="r-sort">' + [['code', 'Prefecture code'], ['name', 'Name'], ['pop', 'Population'], ['area', 'Area'], ['density', 'Density'], ['region', 'Region']].map(function (o) { return '<option value="' + o[0] + '"' + (RS.key === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<button type="button" class="btn btn-line" id="r-dir" aria-label="Toggle sort direction"></button><button type="button" class="btn btn-line" id="r-reset">Reset</button></div>' +
        '<p class="count" id="r-count" role="status" aria-live="polite"></p><div id="r-table"></div>', src: 'Statistics Bureau of Japan (e-Stat prefecture tables); Geospatial Information Authority of Japan' }), 'table');
  }
  function mountRegions(root) {
    var tbl = root.querySelector('#r-table'), q = root.querySelector('#r-q'), reg = root.querySelector('#r-region'), sort = root.querySelector('#r-sort'), dir = root.querySelector('#r-dir'), cnt = root.querySelector('#r-count');
    var cols = [['code', 'No.'], ['name', 'Prefecture'], ['region', 'Region'], ['capital', 'Capital'], ['pop', 'Population'], ['area', 'Area (km²)'], ['density', 'Density (/km²)'], ['share', 'Share']];
    function rows() {
      var t = RS.q.trim().toLowerCase(), list = P.filter(function (p) {
        return (RS.region === 'All' || p.region === RS.region) && (!t || (p.name + ' ' + p.capital + ' ' + p.region).toLowerCase().indexOf(t) >= 0);
      });
      var k = RS.key === 'share' ? 'pop' : RS.key;
      list.sort(function (a, b) {
        var x = a[k], y = b[k];
        return (typeof x === 'string' ? x.localeCompare(y) : x - y) * RS.dir;
      });
      return list;
    }
    function draw(focusKey) {
      var list = rows(), tp = sum(list.map(function (p) { return p.pop; })), ta = sum(list.map(function (p) { return p.area; }));
      dir.textContent = RS.dir > 0 ? 'Ascending ↑' : 'Descending ↓';
      sort.value = RS.key === 'share' ? 'pop' : RS.key;
      cnt.textContent = 'Showing ' + list.length + ' of 47 prefectures' + (list.length ? ' · ' + num(tp) + ' people · ' + num(tp / TOTAL_POP * 100, 1) + '% of the 47-prefecture total' : '');
      if (!list.length) { tbl.innerHTML = '<p class="empty">No prefecture matches “' + esc(RS.q) + '”. Try another name or reset the filters.</p>'; return; }
      var head = cols.map(function (c) {
        var active = RS.key === c[0], num_ = ['pop', 'area', 'density', 'share'].indexOf(c[0]) >= 0;
        return '<th scope="col" class="' + (num_ ? 'n' : '') + '" aria-sort="' + (active ? (RS.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button type="button" class="th-btn" data-sort="' + c[0] + '">' + c[1] + '<span class="si" aria-hidden="true">' + (active ? (RS.dir > 0 ? '▲' : '▼') : '↕') + '</span></button></th>';
      }).join('');
      var body = list.map(function (p) {
        return '<tr><td>' + p.code + '</td><th scope="row">' + p.name + '</th><td>' + p.region + '</td><td>' + p.capital + '</td><td class="n">' + num(p.pop) + '</td><td class="n">' + num(p.area) + '</td><td class="n">' + num(p.density) + '</td><td class="n">' + num(p.pop / TOTAL_POP * 100, 1) + '%</td></tr>';
      }).join('');
      var foot = '<tfoot><tr><th scope="row" colspan="4">' + (list.length === 47 ? 'All 47 prefectures' : 'Selection total') + '</th><td class="n">' + num(tp) + '</td><td class="n">' + num(ta) + '</td><td class="n">' + num(tp / ta) + '</td><td class="n">' + num(tp / TOTAL_POP * 100, 1) + '%</td></tr></tfoot>';
      tbl.innerHTML = '<div class="tbl-wrap tall"><table class="tbl sortable"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody>' + foot + '</table></div>';
      if (focusKey) { var b = tbl.querySelector('[data-sort="' + focusKey + '"]'); if (b) b.focus(); }
    }
    q.addEventListener('input', function () { RS.q = q.value; draw(); });
    reg.addEventListener('change', function () { RS.region = reg.value; draw(); });
    sort.addEventListener('change', function () { RS.key = sort.value; RS.dir = (RS.key === 'pop' || RS.key === 'density' || RS.key === 'area') ? -1 : 1; draw(); });
    dir.addEventListener('click', function () { RS.dir = -RS.dir; draw(); });
    root.querySelector('#r-reset').addEventListener('click', function () { RS.q = ''; RS.region = 'All'; RS.key = 'code'; RS.dir = 1; q.value = ''; reg.value = 'All'; draw(); });
    tbl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sort]'); if (!b) return;
      var k = b.getAttribute('data-sort');
      if (RS.key === k) RS.dir = -RS.dir; else { RS.key = k; RS.dir = (k === 'pop' || k === 'density' || k === 'area' || k === 'share') ? -1 : 1; }
      draw(k);
    });
    root.querySelectorAll('.rcard').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        RS.region = el.getAttribute('data-region'); RS.q = ''; q.value = ''; reg.value = RS.region; draw();
        var t = root.querySelector('#c-table'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    draw();
  }

  /* ---------- 6. Health and Life ---------- */
  function viewHealth() {
    var le = ds('life-exp');
    return pageHead('Health and Life', 'Long lives, an ageing health system', 'Japanese women and men live among the longest lives in the world, and the cost of caring for an older population is the central health-policy question.') +
      stats([
        { label: 'Life expectancy, both sexes', value: '84.1 yrs', year: 2024, approx: true },
        { label: 'Women', value: '87.13 yrs', year: 2024 },
        { label: 'Men', value: '81.09 yrs', year: 2024 },
        { label: 'Healthy life expectancy', value: '72.7 / 75.4', year: 2019, approx: true, note: 'men / women' },
        { label: 'Centenarians', value: '95,119', year: 2024, note: 'September' },
        { label: 'Medical expenditure', value: '¥47.3tn', year: 2023, approx: true, note: 'fiscal year' }
      ]) +
      grid2([
        dsCard('life-exp', dsLine('life-exp', { dec: 1, zero: false, wide: false }), { id: 'c-le', sub: 'Years at birth. Female life expectancy has passed 87; the small dip after 2021 reflects pandemic and ageing-related deaths.' }),
        card({ id: 'c-causes', title: 'Leading causes of death', ref: '2023', sub: 'Share of all deaths (about 1.58 million).', body: C.hbar({ items: D.causes, dec: 1, suffix: '%', labelW: 150, highlight: 0, title: 'Causes of death' }) + '<p class="note">' + AP + ' Rounded shares. Cancer has been the leading cause since 1981.</p>', src: 'MHLW, Vital Statistics (cause-of-death tabulation)' })
      ]) +
      section('Health indicators', card({ id: 'c-indicators', cls: 'wide', title: 'Selected health indicators', ref: '2019–2024', body: listTable(['Indicator', { t: 'Value', n: 1 }, { t: 'Year', n: 1 }, 'Source'], [
        ['Life expectancy at birth, men', '81.09 years', '2024', 'MHLW life tables'], ['Life expectancy at birth, women', '87.13 years', '2024', 'MHLW life tables'],
        ['Healthy life expectancy, men / women', '72.7 / 75.4 years' + AP, '2019', 'MHLW'], ['Infant mortality', '1.8 per 1,000 births' + AP, '2023', 'MHLW Vital Statistics'],
        ['Adults who smoke', '16.7%' + AP, '2019', 'MHLW National Health and Nutrition Survey'], ['Overweight (BMI 25 or more), men / women', '33.0% / 22.3%' + AP, '2019', 'MHLW National Health and Nutrition Survey'],
        ['Population aged 75 and over', '≈16.7%', '2024', 'Statistics Bureau of Japan'], ['Centenarians', '95,119', '2024', 'MHLW']]), src: 'MHLW; Statistics Bureau of Japan' }), 'indicators') +
      section('Health-care resources', stats([
        { label: 'Hospitals', value: '8,060', year: 2023 }, { label: 'General clinics', value: '105,182', year: 2023, approx: true }, { label: 'Dental clinics', value: '66,813', year: 2023, approx: true },
        { label: 'Physicians', value: '343,275', year: 2022 }, { label: 'Physicians per 1,000 people', value: '2.7', year: 2022, approx: true }, { label: 'Hospital beds per 1,000 (OECD)', value: '12.6', year: 2021, approx: true }
      ]) + grid2([
        dsCard('hospitals', dsLine('hospitals', { dec: 0, zero: false }), { id: 'c-resources', sub: 'The number of hospitals keeps falling as small hospitals merge or close.' }),
        dsCard('physicians', dsBar('physicians', { dec: 0 }), { sub: 'Practising physicians, surveyed every two years.' })
      ]), 'resources') +
      section('Health spending', grid2([
        dsCard('med-exp', dsBar('med-exp', { dec: 1, highlight: 8 }), { id: 'c-spending', sub: 'Total spending on medical care, fiscal years, trillion yen.' }),
        card({ title: 'Spending in context', ref: '2022–2023', body: listTable(['Indicator', { t: 'Value', n: 1 }, { t: 'Year', n: 1 }], [
          ['National medical expenditure', '¥47.3 trillion' + AP, 'FY2023'], ['Per person', '≈¥380,000', 'FY2023'], ['Health spending, share of GDP', '≈11.5%', '2022'], ['Population aged 65+', '≈29.3%', '2024']]) + '<p class="note">' + AP + ' Spending figures are rounded; OECD shares use its own definitions.</p>', src: 'MHLW; OECD Health Statistics' })
      ]), 'spending');
  }

  /* ---------- 7. Data Explorer ---------- */
  var EX = { id: 'pop-est', type: 'line', from: 0, to: 9 };
  function exSet(id) { var d = ds(id) || ds('pop-est'); EX.id = d.id; EX.from = 0; EX.to = d.years.length - 1; }
  function viewExplorer(params) {
    var want = params && params.get('d');
    if (want && ds(want) && want !== EX.id) exSet(want);
    if (!ds(EX.id)) exSet('pop-est');
    var groups = {};
    JN.DATASETS.forEach(function (d) { (groups[d.group] = groups[d.group] || []).push(d); });
    var opts = Object.keys(groups).map(function (g) { return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (d) { return '<option value="' + d.id + '"' + (d.id === EX.id ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    return pageHead('Data Explorer', 'Chart any dataset', JN.DATASETS.length + ' datasets from the portal. Choose one, switch between line and bar, set the year range, read the table and download it as CSV.') +
      '<section class="card wide" id="c-explorer"><div class="controls ex-controls">' +
      '<label class="fld grow">Dataset<select id="x-ds">' + opts + '</select></label>' +
      '<div class="fld"><span class="lbl" id="x-type-l">Chart type</span><div class="seg" role="group" aria-labelledby="x-type-l"><button type="button" data-type="line" class="seg-b">Line</button><button type="button" data-type="bar" class="seg-b">Bar</button></div></div>' +
      '<label class="fld">From<select id="x-from"></select></label><label class="fld">To<select id="x-to"></select></label>' +
      '<button type="button" class="btn btn-verm" id="x-csv">Download CSV</button></div>' +
      '<div class="sliders"><label>Start year <input type="range" id="x-sfrom" min="0" max="1" value="0" aria-label="Start year slider"></label><label>End year <input type="range" id="x-sto" min="0" max="1" value="1" aria-label="End year slider"></label></div>' +
      '<div id="x-meta" class="x-meta"></div><div id="x-stats"></div><div id="x-chart" class="x-chart"></div><div id="x-table"></div></section>';
  }
  function mountExplorer(root) {
    var sel = root.querySelector('#x-ds'), from = root.querySelector('#x-from'), to = root.querySelector('#x-to'), sf = root.querySelector('#x-sfrom'), st = root.querySelector('#x-sto');
    var meta = root.querySelector('#x-meta'), st_ = root.querySelector('#x-stats'), ch = root.querySelector('#x-chart'), tb = root.querySelector('#x-table');
    function cur() { return ds(EX.id); }
    function fillSelects() {
      var d = cur(), o = d.years.map(function (y, i) { return '<option value="' + i + '">' + y + '</option>'; }).join('');
      from.innerHTML = o; to.innerHTML = o; sf.max = st.max = d.years.length - 1;
    }
    function draw() {
      var d = cur(), a = EX.from, b = EX.to, yrs = d.years.slice(a, b + 1);
      from.value = a; to.value = b; sf.value = a; st.value = b; sel.value = d.id;
      root.querySelectorAll('.seg-b').forEach(function (x) { var on = x.getAttribute('data-type') === EX.type; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var series = d.series.map(function (s) { return { name: s.name, values: s.values.slice(a, b + 1) }; });
      meta.innerHTML = '<p><b>' + esc(d.title) + '</b> · ' + esc(d.unit) + ' · reference years ' + yrs[0] + '–' + yrs[yrs.length - 1] + (d.approx ? ' · ' + AP + ' rounded or approximate' : '') + '</p><p class="muted">Source: ' + esc(d.source) + (d.note ? '. ' + esc(d.note) : '') + '</p>';
      var s0 = series[0].values, v0 = s0[0], v1 = s0[s0.length - 1], mx = Math.max.apply(null, s0), mn = Math.min.apply(null, s0), dd = d.dec;
      var chg = v1 - v0, pc = v0 !== 0 ? chg / Math.abs(v0) * 100 : null;
      st_.innerHTML = '<div class="stats mini">' + [
        ['First (' + yrs[0] + ')', num(v0, dd)], ['Latest (' + yrs[yrs.length - 1] + ')', num(v1, dd)], ['Change', (chg >= 0 ? '+' : '−') + num(Math.abs(chg), dd) + (pc !== null && yrs.length > 1 ? ' (' + (pc >= 0 ? '+' : '−') + num(Math.abs(pc), 1) + '%)' : '')],
        ['Highest', num(mx, dd) + ' (' + yrs[s0.indexOf(mx)] + ')'], ['Lowest', num(mn, dd) + ' (' + yrs[s0.indexOf(mn)] + ')']
      ].map(function (x) { return '<div class="stat"><div class="stat-l">' + x[0] + (series.length > 1 ? ' · ' + esc(series[0].name) : '') + '</div><div class="stat-v sm">' + x[1] + '</div></div>'; }).join('') + '</div>';
      var common = { wide: true, unit: d.unit, dec: d.dec, title: d.title, series: series };
      ch.innerHTML = EX.type === 'bar' ? C.bar(Object.assign({ labels: yrs.map(String) }, common)) : C.line(Object.assign({ years: yrs }, common));
      var head = '<tr><th scope="col">Year</th>' + series.map(function (s) { return '<th scope="col" class="n">' + esc(s.name) + '</th>'; }).join('') + '</tr>';
      tb.innerHTML = '<div class="tbl-wrap tall short"><table class="tbl"><caption>' + esc(d.title) + ' (' + esc(d.unit) + ')</caption><thead>' + head + '</thead><tbody>' +
        yrs.map(function (y, i) { return '<tr><th scope="row">' + y + '</th>' + series.map(function (s) { return '<td class="n">' + num(s.values[i], d.dec) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    sel.addEventListener('change', function () { exSet(sel.value); fillSelects(); draw(); });
    from.addEventListener('change', function () { EX.from = +from.value; if (EX.from > EX.to) EX.to = EX.from; draw(); });
    to.addEventListener('change', function () { EX.to = +to.value; if (EX.to < EX.from) EX.from = EX.to; draw(); });
    sf.addEventListener('input', function () { EX.from = +sf.value; if (EX.from > EX.to) EX.to = EX.from; draw(); });
    st.addEventListener('input', function () { EX.to = +st.value; if (EX.to < EX.from) EX.from = EX.to; draw(); });
    root.querySelectorAll('.seg-b').forEach(function (b) { b.addEventListener('click', function () { EX.type = b.getAttribute('data-type'); draw(); }); });
    root.querySelector('#x-csv').addEventListener('click', function () {
      var d = cur(), a = EX.from, b = EX.to, q = function (t) { return '"' + String(t).replace(/"/g, '""') + '"'; };
      var lines = [[q('Year')].concat(d.series.map(function (s) { return q(s.name + ' (' + d.unit + ')'); })).join(',')];
      for (var i = a; i <= b; i++) lines.push([d.years[i]].concat(d.series.map(function (s) { return s.values[i] === null || s.values[i] === undefined ? '' : s.values[i]; })).join(','));
      lines.push(q('Source: ' + d.source));
      var blob = new Blob(['﻿' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), url = URL.createObjectURL(blob), el = document.createElement('a');
      el.href = url; el.download = 'japan-in-numbers-' + d.id + '-' + d.years[a] + '-' + d.years[b] + '.csv';
      document.body.appendChild(el); el.click(); document.body.removeChild(el); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    fillSelects(); draw();
  }

  /* ---------- 8. About ---------- */
  function viewAbout() {
    var rows = D.sources.map(function (s) { return ['<b>' + s.name + '</b>', esc(s.refs), '<span class="yr">' + s.ref + '</span>', '<code>' + s.site + '</code>']; });
    return pageHead('About and Sources', 'Method, sources and definitions', 'How the figures were gathered, where they come from and how to read them.') +
      '<div class="notice" role="note"><b>Independent project.</b> Japan in Numbers is an independent educational project. It is <b>not an official government publication</b> and is not affiliated with, endorsed by or produced by the Statistics Bureau of Japan, any ministry or any other body named on this page.</div>' +
      grid2([
        card({ title: 'Methodology', body: '<p>Every figure is a published statistic transcribed into a single data file (<code>data.js</code>) that ships with the page. The site makes no network requests: charts are hand-built SVG drawn in your browser from that file, so it works offline.</p>' +
          '<p>Each figure shows its <b>reference year</b>. Where a value is rounded, estimated, preliminary or rebuilt from published ratios it carries the ' + AP + ' marker. Derived numbers, such as prefecture density and region totals, are computed from the published inputs.</p>' +
          '<p>Series are annual unless a card says otherwise. Fiscal years run April to March. Figures can be revised by their publishers, so check the original release before relying on any number.</p>' }),
        card({ title: 'How to read this site', body: '<ul class="bul"><li>' + AP + ' means rounded or approximate.</li><li>The chip on each card gives the reference years covered.</li><li>Faded bars and dashed lines are projections, not observations.</li><li>Use <b>Data Explorer</b> to see exact values and download them as CSV.</li><li>Press <kbd>/</kbd> to search sections and indicators.</li></ul>' })
      ]) +
      section('Sources', card({ cls: 'wide', title: 'Published sources', ref: '1920–2025', body: listTable(['Publisher', 'Data used', 'Reference years', 'Site'], rows, 'src-tbl'), src: 'Names of publishers are given for attribution only.' }), 'sources') +
      section('Definitions', card({ cls: 'wide', title: 'Terms used', body: '<dl class="defs">' + D.definitions.map(function (d) { return '<dt>' + d[0] + '</dt><dd>' + d[1] + '</dd>'; }).join('') + '</dl>' }), 'definitions') +
      section('Disclaimer', card({ cls: 'wide', title: 'Please note', body: '<p>This is an independent project and <b>not an official government publication</b>. The figures were compiled from published releases for general information and education. Rounding, transcription or revision may mean that a value differs from the original release; the original publication always prevails.</p><p>Nothing here is financial, medical or policy advice. The names of agencies are used only to identify the source of statistics.</p>' }), 'disclaimer');
  }

  /* ---------- registry ---------- */
  JN.routes = {
    '/': { title: 'Overview', render: viewOverview },
    '/population': { title: 'Population', render: viewPopulation },
    '/economy': { title: 'Economy', render: viewEconomy },
    '/labour': { title: 'Labour', render: viewLabour },
    '/regions': { title: 'Regions', render: viewRegions, mount: mountRegions },
    '/health': { title: 'Health and Life', render: viewHealth },
    '/explorer': { title: 'Data Explorer', render: viewExplorer, mount: mountExplorer },
    '/about': { title: 'About and Sources', render: viewAbout }
  };

  /* ---------- search index: sections and indicators ---------- */
  var IDX = [];
  function ix(title, route, a, kw, kind) { IDX.push({ title: title, route: route, a: a || '', kw: (kw || '').toLowerCase(), kind: kind || 'Indicator' }); }
  [['Overview', '/', 'home headline kpi hero featured highlights'], ['Population', '/population', 'people census age pyramid births deaths households'], ['Economy', '/economy', 'gdp inflation trade sectors exports imports'],
   ['Labour', '/labour', 'work jobs unemployment wages shunto hours'], ['Regions', '/regions', 'prefectures table density map'], ['Health and Life', '/health', 'life expectancy hospitals causes of death medical'],
   ['Data Explorer', '/explorer', 'datasets chart csv download'], ['About and Sources', '/about', 'methodology sources definitions disclaimer']].forEach(function (s) { ix(s[0], s[1], '', s[2], 'Section'); });
  [['Population pyramid', '/population', 'c-pyramid', 'age sex male female'], ['Births versus deaths', '/population', 'c-births', 'natural decrease vital statistics'], ['Total fertility rate', '/population', 'c-tfr', 'tfr birth rate children'],
   ['Age structure and ageing', '/population', 'c-age', 'elderly 65 young working age share'], ['Population projection to 2070', '/population', 'c-proj', 'ipss future decline dependency ratio'], ['Households and family', '/population', 'c-house', 'household size marriage single'],
   ['GDP size and growth', '/economy', 'c-gdp', 'nominal real output yen dollars'], ['Inflation (CPI)', '/economy', 'c-inflation', 'prices consumer core'], ['Sector shares of GDP', '/economy', 'c-sectors', 'manufacturing services industry'],
   ['Bank of Japan policy rate', '/economy', 'c-bojrate', 'interest rate boj'], ['Trade balance', '/economy', 'c-trade', 'exports imports deficit surplus'], ['Export and import partners', '/economy', 'c-partners', 'china united states trade partners'],
   ['Export and import products', '/economy', 'c-products', 'cars fuel semiconductors commodities'], ['Unemployment rate', '/labour', 'c-unemp', 'jobless labour force survey'], ['Employment by industry', '/labour', 'c-industry', 'jobs sector workers'],
   ['Wages and earnings', '/labour', 'c-wages', 'pay salary monthly'], ['Shunto spring wage round', '/labour', 'c-shunto', 'rengo pay rise union base-up'], ['Minimum wage', '/labour', 'c-minwage', 'hourly yen prefecture'],
   ['Working hours', '/labour', 'c-hours', 'oecd overtime annual hours'], ['Region summary cards', '/regions', 'c-regions', 'kanto kansai kinki tohoku kyushu hokkaido chubu chugoku shikoku'], ['Most populous prefectures', '/regions', 'c-top', 'top ten ranking'],
   ['Prefecture table (47)', '/regions', 'c-table', 'filter sort capital area density'], ['Life expectancy', '/health', 'c-le', 'longevity men women years'], ['Causes of death', '/health', 'c-causes', 'cancer heart disease mortality'],
   ['Health indicators', '/health', 'c-indicators', 'smoking obesity infant mortality'], ['Hospitals and physicians', '/health', 'c-resources', 'doctors clinics beds'], ['Health spending', '/health', 'c-spending', 'medical expenditure cost'],
   ['Sources and references', '/about', 'sources', 'publishers statistics bureau e-stat'], ['Definitions and glossary', '/about', 'definitions', 'terms meaning'], ['Disclaimer (independent project)', '/about', 'disclaimer', 'unofficial not government']
  ].forEach(function (s) { ix(s[0], s[1], s[2], s[3]); });
  JN.DATASETS.forEach(function (d) { ix(d.title, '/explorer', '', d.group + ' ' + d.unit + ' dataset csv', 'Dataset'); IDX[IDX.length - 1].q = 'd=' + d.id; });
  P.forEach(function (p) { ix(p.name + ' prefecture', '/regions', '', p.region + ' ' + p.capital, 'Prefecture'); IDX[IDX.length - 1].q = 'q=' + encodeURIComponent(p.name); });
  JN.INDEX = IDX;
})();
