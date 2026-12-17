# LibertyMap v0.2 · prototype for Davos 2027

A rotating globe coloured by **Tax Freedom Day**: the day of the year until which, on average, everything a country produces goes to its state. Bright yellow is early in the year (more freedom), dark red is late. Click a country for its date, its world rank and nine more numbers that help choose where to live or base a company: taxes, public debt, inflation, wealth, rule of law, clean government, business rules, free speech, homicides. Every number opens its source on click.

Countries with weak rule of law (WGI score under 35) are hatched and carry a notice: low spending there means a state that collects little, not freedom. The ranking lists only countries with working rule of law (score 60 or more).

Five languages: English, Čeština, Srpski (Latin), Hrvatski, 中文 (`?lang=en|cs|sr|hr|zh`). Country names, dates and numbers come from the browser's `Intl`, so they are correct in every language. A countdown to the World Economic Forum (Davos, 18–22 January 2027) sits on top. Design: the Liberland Web design system (lb-yellow and void, Playfair Display, Archivo, IBM Plex Mono).

No backend, no runtime API calls, no API keys, no tracking. The data archive and the map geometry are bundled into the build. Hash routing (`#/CZE`) makes country links survive a refresh on any static host.

> Independent prototype. Institutions are named only as data sources; nothing implies endorsement or cooperation.

## Run it

Requires Node.js ≥ 22.18.

```bash
npm ci
npm run build && npm run serve      # production build at http://localhost:4173/libertymap/
npm run dev                         # dev server
```

## Checks

```bash
npm run validate:data   # schema + integrity of the archive snapshot
npm run typecheck
npm test                # Vitest: snapshot, Tax Freedom Day, colour levels, countdown, translations complete in 5 languages
npm run test:e2e        # Playwright on the production build (desktop + Pixel 7); run `npm run build` first
npm run check           # all of the above incl. build
```

## Metrics

| Shown as | Series | Source |
|---|---|---|
| **Tax Freedom Day** (globe) | general government expenditure % GDP × 365 | IMF Fiscal Monitor, Oct 2026 |
| Taxes and contributions | general government revenue % GDP | IMF Fiscal Monitor |
| Public debt | gross debt % GDP | IMF WEO, Oct 2026 |
| Inflation | average consumer prices, % change (best: close to 2 %) | IMF WEO |
| Wealth per person | GDP per capita, PPP, international $ | IMF WEO |
| Rule of law, clean government, business rules, free speech and elections | WGI RL, CC, RQ, VA scores 0–100 | World Bank WGI, 2025 edition (CC BY 4.0) |
| Homicides | per 100,000 people (latest year since 2015) | World Bank WDI / UNODC (CC BY 4.0) |

Each tile shows the value, a bar, a five-step rating (poor … excellent) and the world rank. Bands are in `src/metrics.ts`. Tax Freedom Day is computed from spending, not only taxes, because deficits are future taxes; the latest IMF year is flagged as a possible staff estimate. Missing values are shown as missing, never as zero.

## Data archive

```
src/metrics.ts                   what is measured: series codes, direction, rating bands, thresholds
src/data/countries.json          latest value + year per country and metric (generated; the app reads only this)
src/data/sources.json            source registry: publisher, licence, methodology, comparability
src/data/world-110m.topo.json    Natural Earth 1:110m, ISO3 ids (generated)
src/data/snapshot-manifest.json  URLs, retrieval time, SHA-256 of each upstream response (generated)
data/raw/upstream-filtered.json  the upstream rows that were kept, for audit
```

The app reads one file, `countries.json`; pointing LibertyMap at another archive means producing that file in the same shape (`src/schema.ts`).

```bash
export NODE_USE_ENV_PROXY=1   # only behind an HTTP(S) proxy
npm run import:data           # needs api.worldbank.org and www.imf.org
npm run validate:data && npm test
git diff --stat src/data
```

## Images

From the Liberland presentation materials: the escutcheon (nav), Liberland on the Danube from the air (video placeholder until the video exists) and the Gornja Siga map (Davos section). Replace `src/assets/liberland-danube.jpg` with a `<video>` in `App.tsx` when the video is ready.

## Publishing

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Next steps: [ROADMAP.md](ROADMAP.md).
