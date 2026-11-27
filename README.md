[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/syou6/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/syou6/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

Built for the [make.fun bounty](https://make.fun/bounty/best-national-statistics-site-20261126-0539) — Make the best national statistics site.

# Japan in Numbers

An independent, dependency-free statistics portal for Japan. It runs offline in a desktop or phone browser from plain static files: no build step, no network request, no external fonts, scripts, images or stylesheets. Charts are hand-built inline SVG.

This is an independent project and **not an official government publication**.

## Sections

Eight hash-routed sections, all reachable from the header navigation:

| Route | Section | Contents |
| --- | --- | --- |
| `#/` | Overview | Hero, 12 headline KPI cards with sparklines and trend arrows, population trend 1920–2070, age donut, featured prefectures, highlights |
| `#/population` | Population | Pyramid, births vs deaths, fertility rate, age structure, projection to 2070, households and family indicators |
| `#/economy` | Economy | GDP size and growth, inflation, sector shares, trade balance, export and import partners and products |
| `#/labour` | Labour | Unemployment, employment by industry, wages, Shunto, minimum wage, working hours |
| `#/regions` | Regions | Region summary cards, top-10 and density charts, filterable and sortable table of all 47 prefectures |
| `#/health` | Health and Life | Life expectancy, causes of death, health indicators, health-care resources and spending |
| `#/explorer` | Data Explorer | 27 datasets, line or bar chart, year range via selects and sliders, data table, CSV download |
| `#/about` | About and Sources | Methodology, sources with reference years, definitions, disclaimer |

The header search box filters an index of sections, indicators, datasets and prefectures. Press `/` to focus it, use the arrow keys to move through results, `Enter` to open one and `Esc` to close.

Each figure shows its reference year. A `≈` marker flags values that are rounded, estimated or approximate.

## Data sources

Statistics Bureau of Japan (2020 Population Census, Population Estimates 2024, Labour Force Survey, CPI), e-Stat (prefecture tables), Bank of Japan (policy rate, balance of payments), Ministry of Health, Labour and Welfare (Vital Statistics, life tables, wage statistics, medical institutions), Cabinet Office (national accounts), Ministry of Finance (trade statistics), IPSS (population projections), Geospatial Information Authority of Japan (land area), World Bank (GDP in US dollars, life expectancy), OECD (health and hours worked) and Rengo (Shunto). All figures live in `app/data.js`; the About page lists each source with its reference years.

## Files

```
app/index.html   shell: header, nav, search, footer
app/style.css    design system (navy and vermilion), responsive, print styles
app/data.js      all statistics and the source list
app/charts.js    SVG helpers: line, bar, horizontal bar, donut, pyramid, stacked bars, sparkline
app/views.js     one render function per route, plus the search index
app/main.js      hash router, active navigation, search
main.ts          packages the entry for submission
serve.ts         tiny local static server
```

## Run it

Requires Node 22 or later.

```
node serve.ts
```

Then open http://localhost:8080. The site itself works from any static file server (or by opening `app/index.html` directly).

## Build the submission output

```
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` into the output directory, checks that the required site files arrived, prints a short build summary and writes `dossier.json`.
