import { z } from 'zod'
import { METRICS } from './metrics.ts'
import { Countries, Source } from './schema.ts'

type Raw = Record<string, unknown>
export function checkSnapshot(d: { sources: Raw; countries: Raw; topo: Raw; manifest: Raw }): string[] {
  const issues: string[] = []
  const parse = <T,>(label: string, schema: z.ZodType<T>, v: unknown): T | undefined => {
    const r = schema.safeParse(v)
    if (!r.success) { for (const i of r.error.issues) issues.push(`${label}: ${i.path.join('.')} ${i.message}`); return undefined }
    return r.data
  }
  const sources = parse('sources', z.array(Source), d.sources.sources) ?? []
  const countries = parse('countries', Countries, d.countries.countries) ?? {}

  for (const m of METRICS) if (!sources.some((s) => s.id === m.source)) issues.push(`metric ${m.id}: unknown source ${m.source}`)
  for (const [iso, c] of Object.entries(countries)) {
    for (const m of METRICS) {
      const cell = c[m.id]
      if (!cell) continue
      if (m.unit === 'score' && (cell.v < 0 || cell.v > 100)) issues.push(`${iso}.${m.id}: score outside 0–100`)
      if (m.unit === 'pctGdp' && (cell.v < 0 || cell.v > 400)) issues.push(`${iso}.${m.id}: implausible % of GDP`)
      if (m.unit === 'usd' && cell.v <= 0) issues.push(`${iso}.${m.id}: non-positive GDP per capita`)
    }
  }
  // Coverage: the map must be mostly coloured.
  const withMap = Object.values(countries).filter((c) => c.exp).length
  if (withMap < 140) issues.push(`only ${withMap} countries have Tax Freedom Day data; expected ≥ 140`)

  const geoms = ((d.topo.objects as Raw)?.countries as { geometries?: { id?: string }[] })?.geometries ?? []
  const gids = geoms.map((g) => g.id ?? '')
  if (gids.length < 150) issues.push(`geometry: only ${gids.length} shapes`)
  if (new Set(gids).size !== gids.length) issues.push('geometry: duplicate ids')
  for (const iso of Object.keys(countries)) if (!gids.includes(iso)) issues.push(`geometry: no shape for ${iso}`)

  if (!d.manifest.retrievedAt || !Array.isArray(d.manifest.requests) || !(d.manifest.requests as unknown[]).length) issues.push('manifest: missing retrievedAt/requests')
  for (const r of (d.manifest.requests as { sha256?: string }[]) ?? []) if (!/^[0-9a-f]{64}$/.test(r.sha256 ?? '')) issues.push('manifest: request without SHA-256')
  return issues
}
