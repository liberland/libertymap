// What LibertyMap measures. Shared by the importer (which series to fetch) and the app (how to colour and rank).
//
// The map shows one thing: Tax Freedom Day, the day of the year until which a country's output goes, on average,
// to pay for its general government. It is computed here, the same way for every country, from the IMF's general
// government expenditure as a share of GDP:  day = expenditure % GDP × 365. Spending (not only taxes) is used
// because deficits are future taxes.
//
// Everything else is shown when a country is opened: numbers that help choose where to live or base a company.

export type SourceId = 'imf-fm' | 'imf-weo' | 'wb-wgi' | 'wb-wdi'
export type MetricId = 'exp' | 'rev' | 'debt' | 'inf' | 'gdp' | 'rl' | 'cc' | 'rq' | 'va' | 'hom'
export type Group = 'money' | 'rules' | 'safety'

export type Metric = {
  id: MetricId
  source: SourceId
  code: string
  /** First year imported. */
  from: number
  group: Group | null // null: the map metric, not a tile
  /** Which way is better: high, low, or close to 2 % (inflation). */
  better: 'high' | 'low' | 'near2'
  /** Upper bounds (exclusive) of the four lower bands, on the "distance" scale described by `better`. */
  cuts: [number, number, number, number]
  unit: 'pctGdp' | 'pct' | 'score' | 'usd' | 'per100k'
  /** Bar length: the value at which the bar is full. */
  max: number
}

export const METRICS: Metric[] = [
  { id: 'exp', source: 'imf-fm', code: 'G_X_G01_GDP_PT', from: 2019, group: null, better: 'low', cuts: [25, 33.3, 41.7, 50], unit: 'pctGdp', max: 70 },
  { id: 'rev', source: 'imf-fm', code: 'GGR_G01_GDP_PT', from: 2019, group: 'money', better: 'low', cuts: [15, 25, 35, 45], unit: 'pctGdp', max: 60 },
  { id: 'debt', source: 'imf-weo', code: 'GGXWDG_NGDP', from: 2019, group: 'money', better: 'low', cuts: [30, 60, 90, 120], unit: 'pctGdp', max: 150 },
  { id: 'inf', source: 'imf-weo', code: 'PCPIPCH', from: 2019, group: 'money', better: 'near2', cuts: [1, 3, 6, 15], unit: 'pct', max: 20 },
  { id: 'gdp', source: 'imf-weo', code: 'PPPPC', from: 2019, group: 'money', better: 'high', cuts: [10000, 25000, 45000, 70000], unit: 'usd', max: 100000 },
  { id: 'rl', source: 'wb-wgi', code: 'GOV_WGI_RL.SC', from: 2019, group: 'rules', better: 'high', cuts: [20, 40, 60, 80], unit: 'score', max: 100 },
  { id: 'cc', source: 'wb-wgi', code: 'GOV_WGI_CC.SC', from: 2019, group: 'rules', better: 'high', cuts: [20, 40, 60, 80], unit: 'score', max: 100 },
  { id: 'rq', source: 'wb-wgi', code: 'GOV_WGI_RQ.SC', from: 2019, group: 'rules', better: 'high', cuts: [20, 40, 60, 80], unit: 'score', max: 100 },
  { id: 'va', source: 'wb-wgi', code: 'GOV_WGI_VA.SC', from: 2019, group: 'rules', better: 'high', cuts: [20, 40, 60, 80], unit: 'score', max: 100 },
  { id: 'hom', source: 'wb-wdi', code: 'VC.IHR.PSRC.P5', from: 2015, group: 'safety', better: 'low', cuts: [1, 2.5, 5, 15], unit: 'per100k', max: 30 },
]
export const GROUPS: Group[] = ['money', 'rules', 'safety']
export const metricById = (id: MetricId) => METRICS.find((m) => m.id === id)!

export type Level = 0 | 1 | 2 | 3 | 4
/** Five levels, dark red (0, least freedom) to bright yellow (4, most). Lightness rises with the level, so the
 *  order reads without colour vision too; level words or months always accompany the colours. */
export const LEVEL_COLOURS = ['#8c2f1b', '#c8541e', '#dfa01b', '#f1c823', '#fff0a6'] as const
export const NO_DATA_COLOUR = '#2a2b30'

export function level(value: number, m: Metric): Level {
  const x = m.better === 'near2' ? Math.abs(value - 2) : value
  let i = m.cuts.findIndex((c) => x < c)
  if (i === -1) i = 4
  return (m.better === 'high' ? i : 4 - i) as Level
}

/** Day of the year (1–365) on which the country stops working for the state. */
/** Spending at or above this share of GDP (e.g. Libya, IMF 2025 estimate: 101.7%) cannot be read as days worked for the state:
 *  such values are treated as no data, so the country shows no Tax Freedom Day instead of a capped 31 December. */
export const EXP_RELIABLE_BELOW = 100

export const taxFreedomDay = (expenditurePctGdp: number) => Math.min(365, Math.max(1, Math.round((expenditurePctGdp / 100) * 365)))

/** Day-of-year → a date in a common (non-leap) year, for display without a year. */
export const dayToDate = (day: number) => new Date(Date.UTC(2025, 0, day))

/** Rule-of-law thresholds (WGI score, 0–100). Low spending in a state that cannot enforce the law is not freedom:
 *  such countries are hatched on the globe and left out of the ranking. */
export const WEAK_LAW_BELOW = 35
export const RANKING_LAW_MIN = 60
