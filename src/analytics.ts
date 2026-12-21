// Visitor statistics. Both services are optional and switched on at build time (see docs/ANALYTICS.md):
//   VITE_GOATCOUNTER  GoatCounter site code: cookieless page views, referrers, countries, and the public visitor counter.
//   VITE_GA_ID        Google Analytics 4 measurement ID (G-…) or Google Tag Manager container ID (GTM-…):
//                     loaded only after the visitor accepts it in the banner.
// With neither set (local builds, tests) nothing is loaded and no request leaves the page.

const GA_ID = (import.meta.env.VITE_GA_ID as string | undefined)?.trim() || ''
const GC_CODE = (import.meta.env.VITE_GOATCOUNTER as string | undefined)?.trim() || ''
const CONSENT_KEY = 'libertymap-analytics-consent'

export const gaEnabled = /^(G|GTM)-[A-Z0-9]+$/.test(GA_ID)
const isGtm = GA_ID.startsWith('GTM-')
export const gcEnabled = /^[a-z0-9-]+$/.test(GC_CODE)
const gcBase = `https://${GC_CODE}.goatcounter.com`

type Consent = 'granted' | 'denied'
type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
    goatcounter?: { count?: (o: { path: string; title?: string; event?: boolean }) => void; no_onload?: boolean }
  }
}

export function storedConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

function addScript(src: string, attrs: Record<string, string> = {}) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v)
  document.head.appendChild(s)
}

const path = () => location.pathname + location.hash.replace(/^#/, '')

let gaLoaded = false
function loadGa() {
  if (!gaEnabled || gaLoaded) return
  gaLoaded = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date())
  if (isGtm) {
    // Tag Manager: the container decides which tags (GA4 etc.) fire; 'gtm.js' is the event its page-view triggers wait for.
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GA_ID)}`)
  } else {
    window.gtag('config', GA_ID, { page_path: path() })
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`)
  }
}

export function setConsent(c: Consent) {
  try { localStorage.setItem(CONSENT_KEY, c) } catch { /* private mode: ask again next visit */ }
  if (c === 'granted') loadGa()
  else if (gaLoaded) location.reload() // GA is already running: a reload is the only clean way to stop it.
}

/** Call once at start-up. */
export function initAnalytics() {
  if (gcEnabled) addScript('https://gc.zgo.at/count.js', { 'data-goatcounter': `${gcBase}/count` })
  if (storedConsent() === 'granted') loadGa()
}

/** A country card was opened: counted as a page view of #/ISO3, so both tools show which countries people look at. */
export function trackCountry(iso3: string) {
  const p = `${location.pathname.replace(/\/$/, '')}/${iso3}`
  window.goatcounter?.count?.({ path: p, title: iso3 })
  if (!gaLoaded) return
  if (isGtm) window.dataLayer!.push({ event: 'country_view', page_path: p, page_title: `LibertyMap · ${iso3}`, country_code: iso3 })
  else window.gtag?.('event', 'page_view', { page_path: p, page_title: `LibertyMap · ${iso3}`, country_code: iso3 })
}

/** Total visitors from GoatCounter's public counter, or null when it is off or unreachable. */
export async function fetchVisitorCount(): Promise<number | null> {
  if (!gcEnabled) return null
  try {
    const r = await fetch(`${gcBase}/counter/TOTAL.json`)
    if (!r.ok) return null
    const { count } = (await r.json()) as { count?: string | number }
    const n = Number(String(count ?? '').replace(/\D/g, ''))
    return Number.isFinite(n) && n > 0 ? n : null
  } catch {
    return null
  }
}
