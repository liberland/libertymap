import { z } from 'zod'
import { Countries, Source, type Cell } from '../schema.ts'
import { EXP_RELIABLE_BELOW, METRICS, type Metric, type MetricId } from '../metrics.ts'
import sourcesRaw from './sources.json'
import countriesRaw from './countries.json'
import manifestRaw from './snapshot-manifest.json'

// Parsed (and therefore validated) at load: a malformed snapshot fails loudly instead of rendering wrong numbers.
export const sources = z.array(Source).parse(sourcesRaw.sources)
export const data = Countries.parse(countriesRaw.countries)
// Expenditure of 100% of GDP or more gives no meaningful Tax Freedom Day: drop it, so globe, ranking, search and card all show no data.
for (const c of Object.values(data)) if (c.exp && c.exp.v >= EXP_RELIABLE_BELOW) delete c.exp
export const manifest = manifestRaw as { retrievedAt: string; importerVersion: string }
export const sourceById = (id: string) => sources.find((s) => s.id === id)!

export const cell = (iso3: string, id: MetricId): Cell | undefined => data[iso3]?.[id]

/** 1 = best. Ties share a rank. Returns undefined when the country has no value. */
const rankCache = new Map<MetricId, Map<string, number>>()
export function rank(iso3: string, m: Metric): { rank: number; of: number } | undefined {
  let ranks = rankCache.get(m.id)
  if (!ranks) {
    const key = (v: number) => (m.better === 'high' ? -v : m.better === 'near2' ? Math.abs(v - 2) : v)
    const rows = Object.entries(data).filter(([, c]) => c[m.id]).map(([iso, c]) => [iso, key(c[m.id]!.v)] as const).sort((a, b) => a[1] - b[1])
    ranks = new Map()
    rows.forEach(([iso, k], i) => ranks!.set(iso, i > 0 && k === rows[i - 1][1] ? ranks!.get(rows[i - 1][0])! : i + 1))
    rankCache.set(m.id, ranks)
  }
  const r = ranks.get(iso3)
  return r ? { rank: r, of: ranks.size } : undefined
}

/** Exact source of one value: the upstream page or API query for this country and series. */
export function sourceUrl(iso3: string, m: Metric): string {
  if (m.source === 'wb-wgi') return `https://api.worldbank.org/v2/country/${iso3}/indicator/${m.code}?source=3&format=json`
  if (m.source === 'wb-wdi') return `https://data.worldbank.org/indicator/${m.code}?locations=${data[iso3]?.iso2 ?? ''}`
  return `https://www.imf.org/external/datamapper/${m.code}@${m.source === 'imf-fm' ? 'FM' : 'WEO'}/${iso3}`
}

export const METRIC_LIST = METRICS
