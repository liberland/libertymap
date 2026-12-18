import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { checkSnapshot } from '../src/validate'
import { data } from '../src/data'
import { Cell } from '../src/schema'
import { METRICS, dayToDate, level, metricById, taxFreedomDay } from '../src/metrics'
import { remaining, DAVOS_TARGET } from '../src/engine/countdown'
import { fillFor } from '../src/engine/colour'
import { dictionaries, LANGS } from '../src/i18n'

const read = (p: string) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'))
const snapshot = () => ({ sources: read('sources.json'), countries: read('countries.json'), topo: read('world-110m.topo.json'), manifest: read('snapshot-manifest.json') })

describe('archive snapshot', () => {
  it('passes schema and integrity validation', () => {
    expect(checkSnapshot(snapshot())).toEqual([])
  })

  it('covers most of the world for the map metric and every metric somewhere', () => {
    const c = snapshot().countries.countries as Record<string, Record<string, unknown>>
    expect(Object.values(c).filter((x) => x.exp).length).toBeGreaterThanOrEqual(150)
    for (const m of METRICS) expect(Object.values(c).filter((x) => x[m.id]).length, m.id).toBeGreaterThan(100)
  })

  it('flags an implausible value and a missing source', () => {
    const s = snapshot()
    s.countries.countries.CZE.rl.v = 140
    s.sources.sources = s.sources.sources.filter((x: { id: string }) => x.id !== 'wb-wdi')
    const issues = checkSnapshot(s)
    expect(issues.some((i) => i.includes('CZE.rl'))).toBe(true)
    expect(issues.some((i) => i.includes('unknown source wb-wdi'))).toBe(true)
  })

  it('never stores a missing value as a number', () => {
    expect(Cell.safeParse({ y: 2025, v: null }).success).toBe(false)
  })
})

describe('Tax Freedom Day', () => {
  it('is expenditure share × 365, as a calendar day', () => {
    expect(taxFreedomDay(43.1)).toBe(157)
    expect(dayToDate(157).toISOString().slice(0, 10)).toBe('2025-06-06')
    expect(taxFreedomDay(0)).toBe(1)
    expect(taxFreedomDay(120)).toBe(365)
  })

  it('shows no date where spending is 100% of GDP or more (Libya)', () => {
    expect(data.LBY.exp).toBeUndefined()
    expect(data.LBY.rev).toBeDefined()
    for (const c of Object.values(data)) if (c.exp) expect(c.exp.v).toBeLessThan(100)
  })

  it('colours by month: before April brightest, July or later darkest', () => {
    const m = metricById('exp')
    expect(level(20, m)).toBe(4) // ~ 13 March
    expect(level(30, m)).toBe(3) // April
    expect(level(38, m)).toBe(2) // May
    expect(level(45, m)).toBe(1) // June
    expect(level(55, m)).toBe(0) // July
    expect(fillFor(undefined, m)).toBe('#2a2b30')
  })

  it('rates inflation by distance from 2 %', () => {
    const inf = metricById('inf')
    expect(level(2, inf)).toBe(4)
    expect(level(-3, inf)).toBe(2)
    expect(level(40, inf)).toBe(0)
  })
})

describe('countdown', () => {
  it('targets 18 January 2027, 00:00 CET', () => {
    expect(new Date(DAVOS_TARGET).toISOString()).toBe('2027-01-17T23:00:00.000Z')
    expect(remaining(Date.UTC(2027, 0, 16, 23, 0, 0))).toMatchObject({ days: 1, hours: 0, done: false })
    expect(remaining(DAVOS_TARGET + 1).done).toBe(true)
  })
})

describe('translations', () => {
  it('cover the same keys in all five languages, none empty', () => {
    const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k])).sort()
    const base = keys(dictionaries.en)
    for (const l of LANGS) {
      expect(keys(dictionaries[l]), l).toEqual(base)
      for (const [k, v] of Object.entries(dictionaries[l])) if (typeof v === 'string') expect(v.trim(), `${l}.${k}`).not.toBe('')
    }
  })
})
