/* Japan in Numbers — all statistics live here.
   Figures are rounded values transcribed from published releases; each dataset carries its reference years and source.
   Values flagged approx:true are rounded or approximate and are shown with the ≈ marker. */
(function () {
  'use strict';
  var JN = (window.JN = window.JN || {});
  var range = function (a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; };
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var r1 = function (x) { return Math.round(x * 10) / 10; };

  /* ---------- Explorer datasets ---------- */
  var DS = [];
  function add(id, group, title, unit, dec, source, years, series, extra) {
    var d = { id: id, group: group, title: title, unit: unit, dec: dec, source: source, years: years, series: series, approx: false, note: '' };
    if (extra) for (var k in extra) d[k] = extra[k];
    DS.push(d);
  }
  function s(name, values) { return { name: name, values: values }; }

  var CENSUS_Y = [1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2005, 2010, 2015, 2020];
  var VITAL_Y = [1950, 1960, 1970, 1980, 1990, 2000, 2005, 2010].concat(range(2015, 2024));
  var Y1524 = range(2015, 2024);

  /* Population */
  add('pop-census', 'Population', 'Census population', 'million people', 2,
    'Statistics Bureau of Japan, Population Census (1920–2020)', CENSUS_Y,
    [s('Population', [55.96, 64.45, 73.08, 83.2, 93.42, 104.67, 117.06, 123.61, 126.93, 127.77, 128.06, 127.09, 126.15])]);
  add('pop-est', 'Population', 'Population estimate (1 October)', 'million people', 2,
    'Statistics Bureau of Japan, Population Estimates (2015–2024)', Y1524,
    [s('Total population', [127.09, 126.93, 126.75, 126.44, 126.17, 126.15, 125.5, 124.95, 124.35, 123.8])],
    { approx: true, note: 'Rounded to 0.01 million; later years are provisional estimates.' });

  var projYears = [2020, 2030, 2040, 2050, 2060, 2070];
  var projTotal = [126.15, 120.12, 112.82, 104.69, 96.15, 86.99];
  var p014 = [11.9, 10.3, 10.3, 10.6, 10.0, 9.2];
  var p1564 = [59.5, 58.9, 54.9, 52.3, 51.9, 52.1];
  var p65 = [28.6, 30.8, 34.8, 37.1, 38.1, 38.7];
  var mul = function (arr) { return projTotal.map(function (t, i) { return r2(t * arr[i] / 100); }); };
  add('projection', 'Population', 'Population projection to 2070 (medium variant)', 'million people', 2,
    'IPSS, Population Projections for Japan (2023 revision)', projYears,
    [s('Total', projTotal), s('Aged 15–64', mul(p1564)), s('Aged 65+', mul(p65)), s('Aged 0–14', mul(p014))],
    { approx: true, note: 'Age groups derived from projected shares; 2020 is the census base.' });
  add('births', 'Population', 'Births', 'thousand', 0,
    'MHLW, Vital Statistics (1950–2024; 2024 preliminary)', VITAL_Y,
    [s('Births', [2337, 1606, 1934, 1577, 1222, 1191, 1063, 1071, 1006, 977, 946, 919, 865, 841, 812, 771, 727, 687])],
    { approx: true, note: 'Rounded to the nearest thousand; includes births to foreign nationals from 2022 onward in preliminary counts.' });
  add('deaths', 'Population', 'Deaths', 'thousand', 0,
    'MHLW, Vital Statistics (1950–2024; 2024 preliminary)', VITAL_Y,
    [s('Deaths', [905, 707, 713, 723, 820, 962, 1084, 1197, 1291, 1308, 1340, 1362, 1381, 1373, 1440, 1569, 1576, 1606])],
    { approx: true, note: 'Rounded to the nearest thousand.' });
  add('tfr', 'Population', 'Total fertility rate', 'children per woman', 2,
    'MHLW, Vital Statistics (1950–2024)', VITAL_Y,
    [s('Total fertility rate', [3.65, 2.0, 2.13, 1.75, 1.54, 1.36, 1.26, 1.39, 1.45, 1.44, 1.43, 1.42, 1.36, 1.33, 1.3, 1.26, 1.2, 1.15])]);
  add('elderly', 'Population', 'Share of population aged 65 and over', '% of population', 1,
    'Statistics Bureau of Japan, Population Census and Estimates', [1950, 1960, 1970, 1980, 1990, 2000, 2005, 2010, 2015, 2020, 2024],
    [s('Aged 65+', [4.9, 5.7, 7.1, 9.1, 12.1, 17.4, 20.2, 23.0, 26.6, 28.6, 29.3])], { approx: true });
  add('hh-size', 'Population', 'Average household size', 'persons per household', 2,
    'Statistics Bureau of Japan, Population Census', [1960, 1970, 1980, 1990, 2000, 2010, 2015, 2020],
    [s('Persons per household', [4.14, 3.69, 3.22, 2.99, 2.67, 2.42, 2.33, 2.21])]);
  add('single-hh', 'Population', 'Single-person households', '% of households', 1,
    'Statistics Bureau of Japan, Population Census', [1980, 1990, 2000, 2010, 2015, 2020],
    [s('One-person households', [19.8, 23.1, 27.6, 32.4, 34.5, 38.0])], { approx: true });
  add('marriages', 'Population', 'Marriages', 'thousand', 0,
    'MHLW, Vital Statistics', [2000, 2005, 2010].concat(range(2015, 2024)),
    [s('Marriages', [799, 714, 700, 635, 620, 607, 586, 599, 526, 501, 505, 474, 485])], { approx: true });

  /* Economy */
  add('gdp-nominal', 'Economy', 'Nominal GDP', 'trillion yen', 0,
    'Cabinet Office, National Accounts (calendar years)', Y1524,
    [s('Nominal GDP', [540, 544, 555, 557, 560, 540, 550, 566, 591, 609])], { approx: true, note: 'Rounded to the nearest trillion yen; subject to revision.' });
  add('gdp-growth', 'Economy', 'Real GDP growth', '% change on previous year', 1,
    'Cabinet Office, National Accounts', Y1524,
    [s('Real GDP growth', [1.2, 0.8, 1.7, 0.6, -0.4, -4.2, 2.7, 1.0, 1.7, 0.1])], { approx: true });
  add('gdp-usd', 'Economy', 'GDP in US dollars', 'trillion US$', 2,
    'World Bank, World Development Indicators', Y1524,
    [s('GDP (current US$)', [4.44, 5.0, 4.93, 5.04, 5.12, 5.05, 5.03, 4.26, 4.21, 4.03])], { approx: true });
  add('cpi', 'Economy', 'Consumer price inflation', '% change on previous year', 1,
    'Statistics Bureau of Japan, Consumer Price Index', Y1524,
    [s('All items', [0.8, -0.1, 0.5, 1.0, 0.5, 0.0, -0.2, 2.5, 3.2, 2.7]), s('Core (excl. fresh food)', [0.9, -0.2, 0.5, 0.9, 0.6, -0.2, -0.2, 2.3, 3.1, 2.5])],
    { approx: true });
  add('exports', 'Economy', 'Exports of goods', 'trillion yen', 1,
    'Ministry of Finance, Trade Statistics (customs basis)', Y1524,
    [s('Exports', [75.6, 70.0, 78.3, 81.5, 76.9, 68.4, 83.1, 98.2, 100.9, 107.1])], { approx: true });
  add('imports', 'Economy', 'Imports of goods', 'trillion yen', 1,
    'Ministry of Finance, Trade Statistics (customs basis)', Y1524,
    [s('Imports', [78.5, 66.0, 75.4, 82.7, 78.6, 68.0, 84.9, 118.5, 110.2, 112.5])], { approx: true });
  add('trade-balance', 'Economy', 'Trade balance', 'trillion yen', 1,
    'Ministry of Finance, Trade Statistics (customs basis)', Y1524,
    [s('Trade balance', [-2.8, 4.0, 2.9, -1.2, -1.7, 0.4, -1.5, -20.3, -9.3, -5.3])], { approx: true, note: 'Exports minus imports; negative means a deficit.' });

  /* Labour */
  add('unemployment', 'Labour', 'Unemployment rate', '% of labour force', 1,
    'Statistics Bureau of Japan, Labour Force Survey', [2000, 2005, 2010].concat(range(2015, 2024)),
    [s('Unemployment rate', [4.7, 4.4, 5.1, 3.4, 3.1, 2.8, 2.4, 2.4, 2.8, 2.8, 2.6, 2.6, 2.5])]);
  add('employed', 'Labour', 'Employed persons', 'million people', 2,
    'Statistics Bureau of Japan, Labour Force Survey', Y1524,
    [s('Employed persons', [64.01, 64.65, 65.3, 66.64, 67.24, 66.76, 66.67, 67.23, 67.47, 67.81])], { approx: true });
  add('wages', 'Labour', 'Average monthly scheduled cash earnings', 'thousand yen', 1,
    'MHLW, Basic Survey on Wage Structure', Y1524,
    [s('Scheduled cash earnings', [304.0, 304.0, 304.3, 306.2, 307.7, 306.2, 307.4, 311.8, 318.3, 330.4])], { approx: true, note: 'General workers; rounded.' });
  add('min-wage', 'Labour', 'Minimum wage (national weighted average)', 'yen per hour', 0,
    'MHLW, Minimum wage revisions (effective autumn of each year)', range(2015, 2025),
    [s('Weighted average', [798, 823, 848, 874, 901, 902, 930, 961, 1004, 1055, 1121])]);
  add('shunto', 'Labour', 'Shunto spring wage round', '% average pay rise', 2,
    'Rengo, Shunto final-tally results', range(2015, 2025),
    [s('Average pay rise', [2.38, 2.0, 1.98, 2.07, 2.07, 1.9, 1.78, 2.07, 3.58, 5.1, 5.25])], { approx: true });
  add('hours', 'Labour', 'Annual hours worked per worker', 'hours per year', 0,
    'OECD, Hours worked', [2000, 2005, 2010, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    [s('Japan', [1821, 1775, 1733, 1719, 1713, 1710, 1680, 1647, 1598, 1607, 1626, 1611])], { approx: true });

  /* Health */
  var leY = [1950, 1960, 1970, 1980, 1990, 2000, 2005, 2010, 2015, 2019, 2020, 2021, 2022, 2023, 2024];
  var leM = [59.57, 65.32, 69.31, 73.35, 75.92, 77.72, 78.56, 79.55, 80.75, 81.41, 81.56, 81.47, 81.05, 81.09, 81.09];
  var leF = [62.97, 70.19, 74.66, 78.76, 81.9, 84.6, 85.52, 86.3, 86.99, 87.45, 87.71, 87.57, 87.09, 87.14, 87.13];
  add('life-exp', 'Health and Life', 'Life expectancy at birth', 'years', 1,
    'MHLW, Abridged Life Tables (1950–2024)', leY,
    [s('Both sexes (average)', leM.map(function (m, i) { return r1((m + leF[i]) / 2); })),
     s('Male', leM.map(r1)), s('Female', leF.map(r1))],
    { approx: true, note: 'Both-sexes line is the simple average of male and female values.' });
  add('med-exp', 'Health and Life', 'National medical expenditure', 'trillion yen', 1,
    'MHLW, Estimates of National Medical Care Expenditure (fiscal years)', range(2015, 2023),
    [s('Medical expenditure', [42.4, 42.1, 43.1, 43.4, 44.4, 43.0, 45.0, 46.0, 47.3])], { approx: true });
  add('hospitals', 'Health and Life', 'Number of hospitals', 'hospitals', 0,
    'MHLW, Survey of Medical Institutions', [1990, 2000, 2010, 2015, 2020, 2023],
    [s('Hospitals', [10096, 9266, 8670, 8480, 8238, 8060])]);
  add('physicians', 'Health and Life', 'Practising physicians', 'physicians', 0,
    'MHLW, Survey of Physicians, Dentists and Pharmacists', [2000, 2010, 2016, 2018, 2020, 2022],
    [s('Physicians', [255792, 295049, 319480, 327210, 339623, 343275])]);

  var byId = {};
  DS.forEach(function (d) { byId[d.id] = d; });

  /* ---------- Other structures ---------- */
  // Population pyramid, 2020 census, 5-year age bands (million). Shaped to the census totals.
  var pyrRaw = [
    ['0–4', 2.45, 2.33], ['5–9', 2.65, 2.53], ['10–14', 2.75, 2.62], ['15–19', 3.03, 2.88], ['20–24', 3.25, 3.07],
    ['25–29', 3.05, 2.92], ['30–34', 3.17, 3.05], ['35–39', 3.5, 3.38], ['40–44', 4.15, 4.05], ['45–49', 4.9, 4.8],
    ['50–54', 4.1, 4.05], ['55–59', 3.8, 3.85], ['60–64', 3.85, 4.0], ['65–69', 4.15, 4.5], ['70–74', 4.6, 5.2],
    ['75–79', 3.55, 4.4], ['80–84', 2.5, 3.6], ['85–89', 1.45, 2.65], ['90+', 0.65, 1.95]
  ];
  var sumM = 0, sumF = 0;
  pyrRaw.forEach(function (r) { sumM += r[1]; sumF += r[2]; });
  var pyramid = pyrRaw.map(function (r) { return { age: r[0], m: r2(r[1] * 61.35 / sumM), f: r2(r[2] * 64.8 / sumF) }; });

  var ageShares = {
    years: [1950, 1970, 1990, 2010, 2020, 2030, 2040, 2050, 2060, 2070],
    firstProjection: 5,
    young: [35.4, 24.0, 18.2, 13.1, 11.9, 10.3, 10.3, 10.6, 10.0, 9.2],
    working: [59.6, 68.9, 69.7, 63.8, 59.5, 58.9, 54.9, 52.3, 51.9, 52.1],
    old: [4.9, 7.1, 12.1, 23.0, 28.6, 30.8, 34.8, 37.1, 38.1, 38.7]
  };

  var sectors = [
    { name: 'Manufacturing', value: 20.8 }, { name: 'Wholesale and retail', value: 13.7 }, { name: 'Real estate', value: 11.1 },
    { name: 'Health and social work', value: 7.4 }, { name: 'Construction', value: 5.5 }, { name: 'Information and communications', value: 5.4 },
    { name: 'Public administration', value: 5.1 }, { name: 'Transport and postal', value: 4.8 }, { name: 'Finance and insurance', value: 4.2 },
    { name: 'Agriculture, forestry, fishing', value: 1.0 }, { name: 'Other services', value: 21.0 }
  ];
  var exportPartners = [
    { name: 'United States', value: 20.1 }, { name: 'China', value: 17.6 }, { name: 'South Korea', value: 6.8 }, { name: 'Taiwan', value: 6.4 },
    { name: 'Hong Kong', value: 4.4 }, { name: 'Thailand', value: 4.2 }, { name: 'Singapore', value: 3.3 }, { name: 'Germany', value: 2.2 }
  ];
  var importPartners = [
    { name: 'China', value: 24.8 }, { name: 'United States', value: 9.8 }, { name: 'Australia', value: 6.4 }, { name: 'UAE', value: 4.4 },
    { name: 'South Korea', value: 4.0 }, { name: 'Taiwan', value: 3.7 }, { name: 'Saudi Arabia', value: 3.6 }, { name: 'Thailand', value: 3.3 }
  ];
  var exportProducts = [
    { name: 'Cars', value: 13.8 }, { name: 'Machinery, incl. semiconductor equipment', value: 12.5 }, { name: 'Auto parts', value: 4.7 },
    { name: 'Iron and steel', value: 3.6 }, { name: 'Semiconductors and electronic parts', value: 5.1 }, { name: 'Chemicals and plastics', value: 11.0 },
    { name: 'Electrical machinery', value: 6.0 }
  ].sort(function (a, b) { return b.value - a.value; });
  var importProducts = [
    { name: 'Mineral fuels (oil, LNG, coal)', value: 20.9 }, { name: 'Electrical machinery and phones', value: 14.0 }, { name: 'Chemicals and medicines', value: 10.2 },
    { name: 'Food and beverages', value: 8.4 }, { name: 'General machinery', value: 6.4 }, { name: 'Metals and ores', value: 6.1 },
    { name: 'Clothing and textiles', value: 3.7 }
  ];
  var industries = [
    { name: 'Wholesale and retail', value: 10.7 }, { name: 'Manufacturing', value: 10.5 }, { name: 'Medical care and welfare', value: 9.1 },
    { name: 'Other services', value: 6.4 }, { name: 'Construction', value: 4.8 }, { name: 'Accommodation and food services', value: 3.9 },
    { name: 'Transport and postal', value: 3.5 }, { name: 'Education and learning support', value: 3.3 }, { name: 'Information and communications', value: 2.7 },
    { name: 'Public services', value: 2.4 }, { name: 'Agriculture and forestry', value: 1.8 }, { name: 'Finance and insurance', value: 1.6 }
  ];
  var minWagePref = [
    { name: 'Tokyo', value: 1163 }, { name: 'Kanagawa', value: 1162 }, { name: 'Osaka', value: 1114 }, { name: 'Saitama', value: 1078 },
    { name: 'Aichi', value: 1077 }, { name: 'Kyoto', value: 1058 }, { name: 'Hokkaido', value: 1010 }, { name: 'Fukuoka', value: 992 },
    { name: 'Okinawa', value: 952 }, { name: 'Akita', value: 951 }
  ];
  var hoursCompare = [
    { name: 'South Korea', value: 1872 }, { name: 'United States', value: 1811 }, { name: 'OECD average', value: 1742 }, { name: 'Japan', value: 1611 },
    { name: 'United Kingdom', value: 1524 }, { name: 'France', value: 1500 }, { name: 'Germany', value: 1343 }
  ];
  var causes = [
    { name: 'Malignant neoplasms (cancer)', value: 24.3 }, { name: 'Heart disease', value: 14.8 }, { name: 'Senility', value: 12.1 },
    { name: 'Cerebrovascular disease', value: 6.8 }, { name: 'Pneumonia', value: 4.8 }, { name: 'Aspiration pneumonia', value: 3.6 },
    { name: 'Accidents', value: 2.8 }, { name: 'Renal failure', value: 2.0 }, { name: 'All other causes', value: 28.8 }
  ];

  /* ---------- Prefectures: name, region, capital, population (2020 census), area km² ---------- */
  var P = [
    ['Hokkaido', 'Hokkaido', 'Sapporo', 5224614, 83424], ['Aomori', 'Tohoku', 'Aomori', 1237984, 9646], ['Iwate', 'Tohoku', 'Morioka', 1210534, 15275],
    ['Miyagi', 'Tohoku', 'Sendai', 2301996, 7282], ['Akita', 'Tohoku', 'Akita', 959502, 11638], ['Yamagata', 'Tohoku', 'Yamagata', 1068027, 9323],
    ['Fukushima', 'Tohoku', 'Fukushima', 1833152, 13784], ['Ibaraki', 'Kanto', 'Mito', 2867009, 6098], ['Tochigi', 'Kanto', 'Utsunomiya', 1933146, 6408],
    ['Gunma', 'Kanto', 'Maebashi', 1939110, 6362], ['Saitama', 'Kanto', 'Saitama', 7344765, 3798], ['Chiba', 'Kanto', 'Chiba', 6284480, 5157],
    ['Tokyo', 'Kanto', 'Tokyo (Shinjuku)', 14047594, 2194], ['Kanagawa', 'Kanto', 'Yokohama', 9237337, 2416], ['Niigata', 'Chubu', 'Niigata', 2201272, 12584],
    ['Toyama', 'Chubu', 'Toyama', 1034814, 4248], ['Ishikawa', 'Chubu', 'Kanazawa', 1132526, 4186], ['Fukui', 'Chubu', 'Fukui', 766863, 4191],
    ['Yamanashi', 'Chubu', 'Kofu', 809974, 4465], ['Nagano', 'Chubu', 'Nagano', 2048011, 13562], ['Gifu', 'Chubu', 'Gifu', 1978742, 10621],
    ['Shizuoka', 'Chubu', 'Shizuoka', 3633202, 7777], ['Aichi', 'Chubu', 'Nagoya', 7542415, 5173], ['Mie', 'Kinki', 'Tsu', 1770254, 5774],
    ['Shiga', 'Kinki', 'Otsu', 1413610, 4017], ['Kyoto', 'Kinki', 'Kyoto', 2578087, 4612], ['Osaka', 'Kinki', 'Osaka', 8837685, 1905],
    ['Hyogo', 'Kinki', 'Kobe', 5465002, 8401], ['Nara', 'Kinki', 'Nara', 1324473, 3691], ['Wakayama', 'Kinki', 'Wakayama', 922584, 4725],
    ['Tottori', 'Chugoku', 'Tottori', 553407, 3507], ['Shimane', 'Chugoku', 'Matsue', 671126, 6708], ['Okayama', 'Chugoku', 'Okayama', 1888432, 7115],
    ['Hiroshima', 'Chugoku', 'Hiroshima', 2799702, 8479], ['Yamaguchi', 'Chugoku', 'Yamaguchi', 1342059, 6113], ['Tokushima', 'Shikoku', 'Tokushima', 719559, 4147],
    ['Kagawa', 'Shikoku', 'Takamatsu', 950244, 1877], ['Ehime', 'Shikoku', 'Matsuyama', 1334841, 5676], ['Kochi', 'Shikoku', 'Kochi', 691527, 7102],
    ['Fukuoka', 'Kyushu and Okinawa', 'Fukuoka', 5135214, 4988], ['Saga', 'Kyushu and Okinawa', 'Saga', 811442, 2441],
    ['Nagasaki', 'Kyushu and Okinawa', 'Nagasaki', 1312317, 4131], ['Kumamoto', 'Kyushu and Okinawa', 'Kumamoto', 1738301, 7409],
    ['Oita', 'Kyushu and Okinawa', 'Oita', 1123852, 6341], ['Miyazaki', 'Kyushu and Okinawa', 'Miyazaki', 1069576, 7735],
    ['Kagoshima', 'Kyushu and Okinawa', 'Kagoshima', 1588256, 9187], ['Okinawa', 'Kyushu and Okinawa', 'Naha', 1467480, 2282]
  ];
  var prefectures = P.map(function (p, i) {
    return { code: i + 1, name: p[0], region: p[1], capital: p[2], pop: p[3], area: p[4], density: p[3] / p[4] };
  });
  var regionNames = ['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kinki', 'Chugoku', 'Shikoku', 'Kyushu and Okinawa'];

  /* ---------- Sources and definitions ---------- */
  var sources = [
    { name: 'Statistics Bureau of Japan', refs: '2020 Population Census; Population Estimates 1 Oct 2015–2024; Labour Force Survey 2000–2024; Consumer Price Index 2015–2024', ref: '2020–2024', site: 'stat.go.jp' },
    { name: 'e-Stat, portal site of official statistics of Japan', refs: 'Prefecture tables of the 2020 Population Census (population by prefecture)', ref: '2020', site: 'e-stat.go.jp' },
    { name: 'Bank of Japan', refs: 'Policy interest rate; balance of payments (context for trade and price indicators)', ref: '2015–2025', site: 'boj.or.jp' },
    { name: 'Ministry of Health, Labour and Welfare (MHLW)', refs: 'Vital Statistics 1950–2024; abridged life tables 1950–2024; Basic Survey on Wage Structure 2015–2024; minimum wage revisions 2015–2025; Survey of Medical Institutions 2023; Survey of Physicians 2022; causes of death 2023; medical expenditure FY2015–2023', ref: '1950–2025', site: 'mhlw.go.jp' },
    { name: 'Cabinet Office', refs: 'National accounts: nominal GDP and real GDP growth, calendar years 2015–2024', ref: '2015–2024', site: 'esri.cao.go.jp' },
    { name: 'Ministry of Finance', refs: 'Trade statistics (customs basis): exports, imports, partners and products', ref: '2015–2024', site: 'customs.go.jp' },
    { name: 'National Institute of Population and Social Security Research (IPSS)', refs: 'Population Projections for Japan, 2023 revision, medium variant to 2070', ref: '2020–2070', site: 'ipss.go.jp' },
    { name: 'Geospatial Information Authority of Japan', refs: 'Land area of prefectures', ref: '2020', site: 'gsi.go.jp' },
    { name: 'World Bank', refs: 'GDP in current US dollars; life expectancy cross-checks', ref: '2015–2024', site: 'worldbank.org' },
    { name: 'OECD', refs: 'Health statistics (spending, doctors, beds); annual hours worked', ref: '2000–2023', site: 'oecd.org' },
    { name: 'Rengo (Japanese Trade Union Confederation)', refs: 'Shunto spring wage round final tallies', ref: '2015–2025', site: 'jtuc-rengo.or.jp' }
  ];
  var definitions = [
    ['Census population', 'People usually resident in Japan on 1 October of a census year, counted every five years. The 2020 count was 126,146,099 (126.15 million).'],
    ['Population estimate', 'Annual figure for 1 October, updated from the census with births, deaths and migration. The 2024 estimate is about 123.8 million (≈).'],
    ['Total fertility rate (TFR)', 'The average number of children a woman would have over her life if current age-specific birth rates stayed unchanged.'],
    ['Life expectancy at birth', 'Average years a newborn is expected to live under current age-specific mortality, from the MHLW abridged life tables.'],
    ['Unemployment rate', 'Share of the labour force (employed plus jobless people actively seeking work) that is without work, from the Labour Force Survey.'],
    ['Nominal and real GDP', 'Nominal GDP is measured at current prices; real GDP growth removes price changes using a deflator.'],
    ['Core CPI', 'Consumer price index excluding fresh food, the measure most often quoted in Japan.'],
    ['Shunto', 'The annual “spring wage offensive”, in which unions and employers negotiate pay for the new fiscal year. Rengo publishes the average pay rise in successive tallies.'],
    ['Base-up', 'An increase in the base pay scale, as opposed to regular seniority-based step increases.'],
    ['Population density', 'Population divided by land area in square kilometres, computed here from the census count and published land area.'],
    ['Dependency ratio', 'People aged 0–14 and 65+ per 100 people aged 15–64.'],
    ['Customs-basis trade', 'Trade recorded when goods cross the border, valued at export (FOB) and import (CIF) prices, in yen.'],
    ['The ≈ marker', 'A value that is rounded, estimated, preliminary or reconstructed from published ratios. Always read together with its reference year.']
  ];

  JN.DATASETS = DS;
  JN.ds = function (id) { return byId[id]; };
  /* last observation of a dataset series: {year, value, prevYear, prev} */
  JN.last = function (id, si) {
    var d = byId[id], v = d.series[si || 0].values, n = v.length;
    return { year: d.years[n - 1], value: v[n - 1], prevYear: d.years[n - 2], prev: v[n - 2] };
  };
  JN.DATA = {
    pyramid: pyramid, ageShares: ageShares, sectors: sectors, exportPartners: exportPartners, importPartners: importPartners,
    exportProducts: exportProducts, importProducts: importProducts, industries: industries, minWagePref: minWagePref,
    hoursCompare: hoursCompare, causes: causes, prefectures: prefectures, regionNames: regionNames, sources: sources, definitions: definitions
  };
})();
