# Visitor statistics

LibertyMap can report visitors through two services. Both are optional and switched on by GitHub Actions variables, not by
code changes: until a variable is set, the site loads nothing from either service.

| Service | Shows | Cookies | Variable |
|---|---|---|---|
| [GoatCounter](https://www.goatcounter.com) | Visits, referring sites and campaigns, countries, browsers, screen sizes, which country cards are opened; the public visitor counter in the footer | None. Runs for every visitor | `GOATCOUNTER_CODE` |
| [Google Analytics 4](https://analytics.google.com) | The same and more (cities, acquisition channels, real-time view) | Yes. Loads only after the visitor accepts the banner | `GA_MEASUREMENT_ID` |

## GoatCounter (visitor counter and sources)

1. Sign up at <https://www.goatcounter.com/signup>. The **code** you choose (e.g. `libertymap`) becomes `libertymap.goatcounter.com`, where the statistics live.
2. In GoatCounter, open **Settings** and tick **Allow adding visitor counts on your website**. Without it the footer counter stays hidden.
3. In GitHub: **liberland/libertymap → Settings → Secrets and variables → Actions → Variables → New repository variable**: name `GOATCOUNTER_CODE`, value the code (just `libertymap`, not the URL).

## Google Analytics

1. At <https://analytics.google.com>, create a property and a **Web** data stream for `https://libertymap.ll.land`.
2. Copy the stream's **Measurement ID** (`G-XXXXXXXXXX`).
3. Add the repository variable `GA_MEASUREMENT_ID` with that value.

Visitors see a banner asking whether Google Analytics may run; it loads only after **Accept**. "Analytics settings" in the
footer opens the banner again. Visitors who decline are still counted, without cookies, by GoatCounter.

## Deploying the change

Variables are read when the site is built. After adding or changing one, run **Actions → Deploy LibertyMap to GitHub Pages
→ Run workflow** (or push to `main`).

## What is tracked

- A page view when the site opens.
- A page view of `/ISO3` (e.g. `/LBY`) whenever a country card is opened, so both tools list the most viewed countries.
