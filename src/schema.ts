import { z } from 'zod'

export const ISO3 = z.string().regex(/^[A-Z]{3}$/, 'ISO 3166-1 alpha-3 code')

export const Source = z.object({
  id: z.enum(['imf-fm', 'imf-weo', 'wb-wgi', 'wb-wdi']),
  publisher: z.string().min(1),
  title: z.string().min(1),
  datasetUrl: z.url(),
  apiUrl: z.url(),
  methodologyUrl: z.url(),
  license: z.string().min(1),
  licenseUrl: z.url(),
  frequency: z.string().min(1),
  comparability: z.string().min(1),
  version: z.string().min(1),
})
export type Source = z.infer<typeof Source>

/** One metric's latest value for one country. A missing value is absent, never 0. */
export const Cell = z.object({ y: z.number().int().min(2000).max(2100), v: z.number().finite(), est: z.literal(true).optional() })
export type Cell = z.infer<typeof Cell>

export const Country = z
  .object({
    iso2: z.string().regex(/^[A-Z]{2}$/).optional(),
    exp: Cell.optional(), rev: Cell.optional(), debt: Cell.optional(), inf: Cell.optional(), gdp: Cell.optional(),
    rl: Cell.optional(), cc: Cell.optional(), rq: Cell.optional(), va: Cell.optional(), hom: Cell.optional(),
  })
  .strict()
export type Country = z.infer<typeof Country>
export const Countries = z.record(ISO3, Country)
