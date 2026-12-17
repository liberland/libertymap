import { cell, rank, sourceById, sourceUrl } from '../data'
import { fmtDayMonth, fmtNumber, LOCALE, useI18n, type Lang } from '../i18n'
import { GROUPS, LEVEL_COLOURS, METRICS, WEAK_LAW_BELOW, dayToDate, level, metricById, taxFreedomDay, type Level, type Metric } from '../metrics'
import type { Cell } from '../schema'

export function formatValue(v: number, m: Metric, lang: Lang): string {
  const loc = LOCALE[lang]
  if (m.unit === 'pctGdp' || m.unit === 'pct') return new Intl.NumberFormat(loc, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v / 100)
  if (m.unit === 'usd') return new Intl.NumberFormat(loc, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
  if (m.unit === 'score') return fmtNumber(v, lang, 0)
  return fmtNumber(v, lang, 1)
}

function Source({ iso3, m, c }: { iso3: string; m: Metric; c: Cell }) {
  const { t } = useI18n()
  const s = sourceById(m.source)
  return (
    <details className="src">
      <summary>{t.source}</summary>
      <p>{s.publisher} · {s.title} · {t.year} {c.y}{c.est ? ` · ${t.estimate}` : ''}</p>
      <p><a href={sourceUrl(iso3, m)} target="_blank" rel="noopener noreferrer" data-testid="source-link">{t.openSource} →</a></p>
      <p className="src-licence">{t.licence}: <a href={s.licenseUrl} target="_blank" rel="noopener noreferrer">{s.license}</a></p>
    </details>
  )
}

/** The year as a strip of twelve months, filled up to Tax Freedom Day. */
export function YearBar({ day, lvl, compact = false }: { day: number; lvl: Level; compact?: boolean }) {
  const { lang } = useI18n()
  const months = Array.from({ length: 12 }, (_, i) => {
    const days = new Date(Date.UTC(2025, i + 1, 0)).getUTCDate()
    return { days, label: new Intl.DateTimeFormat(LOCALE[lang], { month: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2025, i, 1))) }
  })
  return (
    <div className={`yearbar${compact ? ' compact' : ''}`} aria-hidden="true">
      <div className="yb-track">
        <div className="yb-fill" style={{ width: `${(day / 365) * 100}%`, background: LEVEL_COLOURS[lvl] }} />
        <div className="yb-months">{months.map((m, i) => <span key={i} style={{ flexGrow: m.days }} />)}</div>
      </div>
      {!compact && <div className="yb-labels">{months.map((m, i) => <span key={i} style={{ flexGrow: m.days }}>{m.label}</span>)}</div>}
    </div>
  )
}

function Tile({ iso3, m }: { iso3: string; m: Metric }) {
  const { t, lang } = useI18n()
  const c = cell(iso3, m.id)
  const label = t.metrics[m.id as Exclude<typeof m.id, 'exp'>]
  if (!c) {
    return (
      <div className="tile empty" data-metric={m.id}>
        <p className="tile-label">{label.label}</p>
        <p className="tile-value muted">{t.noData}</p>
        <p className="tile-hint">{label.hint}</p>
      </div>
    )
  }
  const lvl = level(c.v, m)
  const r = rank(iso3, m)
  return (
    <div className="tile" data-metric={m.id} data-level={lvl}>
      <p className="tile-label">{label.label}</p>
      <p className="tile-value" data-testid="value">{formatValue(c.v, m, lang)}</p>
      <div className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, (Math.abs(c.v) / m.max) * 100)}%`, background: LEVEL_COLOURS[lvl] }} /></div>
      <p className="tile-rate"><span className="dot" style={{ background: LEVEL_COLOURS[lvl] }} />{t.levels[lvl]}{r && <span className="rank"> · {t.rankOf(r.rank, r.of)}</span>}</p>
      <p className="tile-hint">{label.hint}</p>
      <Source iso3={iso3} m={m} c={c} />
    </div>
  )
}

export function CountryCard({ iso3, name, onBack }: { iso3: string; name: string; onBack: () => void }) {
  const { t, lang } = useI18n()
  const m = metricById('exp')
  const exp = cell(iso3, 'exp')
  const day = exp ? taxFreedomDay(exp.v) : 0
  const lvl = exp ? level(exp.v, m) : 0
  const r = rank(iso3, m)
  return (
    <article className="card" data-testid="country-card" aria-labelledby="country-name">
      <button className="back" onClick={onBack}>← {t.back}</button>
      <h2 className="country-name" id="country-name">{name}</h2>
      <section className="tfd">
        <p className="label">{t.tfd}</p>
        {exp ? (
          <>
            <p className="tfd-date" data-testid="tfd-date">
              <span className="dot big" style={{ background: LEVEL_COLOURS[lvl] }} />{fmtDayMonth(dayToDate(day), lang)}
            </p>
            <YearBar day={day} lvl={lvl} />
            <p className="tfd-sentence">{t.tfdSentence(day)}</p>
            {r && <p className="tfd-rank" data-testid="tfd-rank">{t.rankOf(r.rank, r.of)}</p>}
            {(cell(iso3, 'rl')?.v ?? 100) < WEAK_LAW_BELOW && <p className="notice" data-testid="weak-law-card">{t.weakLawNote}</p>}
            <Source iso3={iso3} m={m} c={exp} />
          </>
        ) : (
          <p className="tfd-date muted" data-testid="no-data">{t.noData}</p>
        )}
      </section>
      {GROUPS.map((g) => (
        <section className="group" key={g}>
          <h3 className="label">{t.groups[g]}</h3>
          <div className="tiles">{METRICS.filter((x) => x.group === g).map((x) => <Tile key={x.id} iso3={iso3} m={x} />)}</div>
        </section>
      ))}
    </article>
  )
}
