// Reproducible importer for the LibertyMap archive snapshot.
// Fetches every country's latest value of five indicators from official APIs and writes
//   src/data/countries.json          latest value + year per country and metric (the app reads only this)
//   data/raw/upstream-filtered.json  the rows that were kept, for audit
//   src/data/snapshot-manifest.json  URLs, retrieval time, SHA-256 of each upstream response, IMF vintage
// Run: npm run import:data   (needs network access to api.worldbank.org and www.imf.org)
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { METRICS } from '../src/metrics.ts'

const IMPORTER_VERSION = '0.2.0'
const YEARS = { from: 2019, to: 2025 } // IMF years after `to` are projections and are never imported

const sha = (s: string) => createHash('sha256').update(s).digest('hex')
async function get(url: string) {
  const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'libertymap-importer/0.2 (+static snapshot)' } })
  if (!r.ok) throw new Error(`${r.status} for ${url}`)
  const body = await r.text()
  return { body, json: JSON.parse(body) as unknown }
}

const topo = JSON.parse(readFileSync(new URL('../src/data/world-110m.topo.json', import.meta.url), 'utf8'))
const mapIds = new Set<string>(topo.objects.countries.geometries.map((g: { id: string }) => g.id))

const manifest = { importerVersion: IMPORTER_VERSION, retrievedAt: new Date().toISOString(), requests: [] as { url: string; sha256: string; bytes: number; meta?: unknown }[], imfVintages: {} as Record<string, string> }
type Cell = { y: number; v: number; est?: true }
const countries: Record<string, { iso2?: string } & Record<string, Cell | string | undefined>> = {}
const raw: Record<string, unknown> = {}
const round = (v: number) => Math.round(v * 10) / 10

for (const m of METRICS) {
  if (m.source === 'wb-wgi' || m.source === 'wb-wdi') {
    const url = `https://api.worldbank.org/v2/country/all/indicator/${m.code}?format=json&source=${m.source === 'wb-wgi' ? 3 : 2}&date=${m.from}:${YEARS.to}&per_page=20000`
    const { body, json } = await get(url)
    const [meta, rows] = json as [{ lastupdated: string }, { country: { id: string }; countryiso3code: string; date: string; value: number | null }[]]
    if (!Array.isArray(rows)) throw new Error(`Unexpected WB payload for ${m.code}`)
    manifest.requests.push({ url, sha256: sha(body), bytes: body.length, meta: { lastupdated: meta.lastupdated } })
    const kept: unknown[] = []
    for (const r of rows) {
      const iso = r.countryiso3code
      if (!mapIds.has(iso) || r.value == null) continue
      const c = (countries[iso] ??= {})
      const prev = c[m.id] as Cell | undefined
      if (!prev || Number(r.date) > prev.y) { c[m.id] = { y: Number(r.date), v: round(r.value) }; kept.push(r) }
    }
    raw[m.code] = kept
  } else {
    const url = `https://www.imf.org/external/datamapper/api/v1/${m.code}`
    const { body, json } = await get(url)
    const values = (json as { values?: Record<string, Record<string, Record<string, number>>> }).values?.[m.code]
    if (!values) throw new Error(`Unexpected IMF payload for ${m.code}`)
    manifest.requests.push({ url, sha256: sha(body), bytes: body.length })
    const kept: Record<string, unknown> = {}
    for (const [iso, byYear] of Object.entries(values)) {
      if (!mapIds.has(iso)) continue
      const years = Object.keys(byYear).map(Number).filter((y) => y >= m.from && y <= YEARS.to && byYear[y] != null).sort((a, b) => b - a)
      if (!years.length) continue
      const y = years[0]
      // The latest year of a vintage is often an IMF staff estimate; flag it instead of calling it observed.
      ;(countries[iso] ??= {})[m.id] = { y, v: round(byYear[y]), ...(y >= YEARS.to ? { est: true as const } : {}) }
      kept[iso] = { [y]: byYear[y] }
    }
    raw[m.code] = kept
  }
}

const imfMeta = await get('https://www.imf.org/external/datamapper/api/v1/indicators')
const cat = (imfMeta.json as { indicators: Record<string, { source: string; 'last-modified': string }> }).indicators
for (const m of METRICS.filter((m) => m.source !== 'wb-wgi')) manifest.imfVintages[m.code] = `${cat[m.code]?.source} (last modified ${cat[m.code]?.['last-modified']})`

// ISO 3166-1 alpha-2 for every shape, so the app can name countries in any language (Intl.DisplayNames).
const wbc = await get('https://api.worldbank.org/v2/country?format=json&per_page=400')
manifest.requests.push({ url: 'https://api.worldbank.org/v2/country?format=json&per_page=400', sha256: sha(wbc.body), bytes: wbc.body.length })
const iso2: Record<string, string> = { TWN: 'TW', KOS: 'XK' }
for (const c of (wbc.json as [unknown, { id: string; iso2Code: string }[]])[1]) if (/^[A-Z]{2}$/.test(c.iso2Code)) iso2[c.id] ??= c.iso2Code
for (const id of mapIds) if (iso2[id]) (countries[id] ??= {}).iso2 = iso2[id]

const sorted = Object.fromEntries(Object.entries(countries).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(new URL('../src/data/countries.json', import.meta.url), JSON.stringify({ countries: sorted }) + '\n')
writeFileSync(new URL('../data/raw/upstream-filtered.json', import.meta.url), JSON.stringify(raw) + '\n')
const mPath = new URL('../src/data/snapshot-manifest.json', import.meta.url)
const prev = JSON.parse(readFileSync(mPath, 'utf8'))
writeFileSync(mPath, JSON.stringify({ ...manifest, geometry: prev.geometry }, null, 2) + '\n')
console.log(`Wrote ${Object.keys(sorted).length} countries from ${manifest.requests.length} requests.`)
