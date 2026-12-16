# Publishing LibertyMap

## Where it lives

- Source: `liberland/libertymap` (this repository). It was moved out of `liberland/site/libertymap/` with its history on 2026-12-16.
- Live site: **https://libertymap.ll.land/**, served by GitHub Pages from this repository.
- The old address `https://liberlandlimited.com/libertymap/` only redirects here, from the `liberland/site` Pages workflow.

## How it deploys

`.github/workflows/pages.yml` runs on every push to `main`: `npm ci`, data validation, unit tests, build, then publishes `dist/` to GitHub Pages.

- Repository **Settings → Pages → Source: GitHub Actions**, custom domain `libertymap.ll.land`, Enforce HTTPS.
- DNS: `libertymap.ll.land  CNAME  liberland.github.io.` in the `ll.land` zone (same as votula, fasto, christmas, anniversary).
- `libertymap.ai` was not registered at the time of the move. To use it later: register it, point it at GitHub Pages (apex A/AAAA records to GitHub's Pages IPs, `www` CNAME to `liberland.github.io`), and change the custom domain in Settings → Pages.

## Why the same build works anywhere

- `vite.config.ts` uses `base: './'`, so every asset URL is relative to `index.html` (root domain or any sub-path).
- Routing is in the URL hash (`/#/CZE/rule-of-law`), so a refresh always requests `/` and GitHub Pages needs no 404 rewrite.
- `npm run build && npm run serve` still serves the build under `/libertymap/` locally, and the Playwright suite runs against that, which also proves sub-path safety.

## Mailing list

Set repository variable `VITE_SIGNUP_ENDPOINT` (or `VITE_SIGNUP_EMAIL`); the workflow passes it to the build. See README.
