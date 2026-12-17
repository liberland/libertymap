import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { data, manifest } from './data'
import { fillFor } from './engine/colour'
import { countryNameIn, dictionaries, fmtDate, fmtDayMonth, LANG_LABEL, LANG_NAME, LANGS, I18n, type Lang } from './i18n'
import { LEVEL_COLOURS, NO_DATA_COLOUR, RANKING_LAW_MIN, WEAK_LAW_BELOW, dayToDate, level, metricById, taxFreedomDay } from './metrics'
import { Globe, countries, englishName } from './components/Globe'
import { CountryCard, YearBar } from './components/CountryCard'
import { Countdown } from './components/Countdown'
import shield from './assets/liberland-shield.png'
import danube from './assets/liberland-danube.jpg'
import liberlandMap from './assets/liberland-gornja-siga-map.jpg'

const EXP = metricById('exp')

const initialLang = (): Lang => {
  const q = new URLSearchParams(location.search).get('lang')
  const s = q ?? localStorage.getItem('libertymap.lang')
  return (LANGS as readonly string[]).includes(s ?? '') ? (s as Lang) : 'en'
}
// Hash routing (#/CZE) so a country link survives a refresh on any static host and sub-path.
const parseHash = (h: string) => { const m = h.match(/^#\/?([A-Za-z]{3})\b/); return m && countries.some((c) => c.id === m[1].toUpperCase()) ? m[1].toUpperCase() : null }
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function App() {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [selected, setSelected] = useState<string | null>(() => parseHash(location.hash))
  const [query, setQuery] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const t = dictionaries[lang]

  useEffect(() => {
    const onHash = () => setSelected(parseHash(location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => { document.documentElement.lang = lang === 'sr' ? 'sr-Latn' : lang === 'zh' ? 'zh-Hans' : lang; document.title = `LibertyMap · ${t.tfd}` }, [lang, t])

  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem('libertymap.lang', l) }
  const nameOf = useCallback((iso3: string) => countryNameIn(lang, data[iso3]?.iso2, englishName(iso3)), [lang])
  const select = useCallback((iso3: string | null) => {
    setSelected(iso3)
    setQuery('')
    history.replaceState(null, '', iso3 ? `#/${iso3}` : location.pathname + location.search)
    // On narrow screens the card sits under the globe: bring it into view.
    if (iso3 && matchMedia('(max-width: 959px)').matches) requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }))
  }, [])

  const dateOf = (iso3: string) => { const c = data[iso3]?.exp; return c ? fmtDayMonth(dayToDate(taxFreedomDay(c.v)), lang) : null }
  const fill = useCallback((iso3: string) => fillFor(data[iso3]?.exp?.v, EXP), [])
  const label = useCallback((iso3: string) => `${nameOf(iso3)} · ${dateOf(iso3) ?? t.noData}`, [nameOf, t, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const ranked = useMemo(() => Object.keys(data).filter((i) => data[i].exp && (data[i].rl?.v ?? 0) >= RANKING_LAW_MIN).sort((a, b) => data[a].exp!.v - data[b].exp!.v), [])
  const hatched = useMemo(() => new Set(Object.keys(data).filter((i) => data[i].rl && data[i].rl!.v < WEAK_LAW_BELOW)), [])
  const matches = useMemo(() => {
    const q = fold(query.trim())
    if (!q) return []
    return countries.map((c) => ({ id: c.id, name: nameOf(c.id) })).filter((c) => fold(c.name).includes(q) || c.id.toLowerCase() === q).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 6)
  }, [query, nameOf])

  const Row = ({ iso3 }: { iso3: string }) => {
    const c = data[iso3].exp!
    const day = taxFreedomDay(c.v)
    return (
      <li>
        <button className="row" onClick={() => select(iso3)} data-country={iso3}>
          <span className="row-rank">{ranked.indexOf(iso3) + 1}</span>
          <span className="row-name">{nameOf(iso3)}</span>
          <span className="row-date">{fmtDayMonth(dayToDate(day), lang)}</span>
          <YearBar day={day} lvl={level(c.v, EXP)} compact />
        </button>
      </li>
    )
  }

  return (
    <I18n.Provider value={{ t, lang, setLang }}>
      <a className="skip" href="#explore">{t.skip}</a>
      <header className="nav" data-theme="dark">
        <div className="wrap nav-row">
          <a className="brand" href="#" onClick={(e) => { e.preventDefault(); select(null) }}>
            <img src={shield} alt="" width="19" height="26" />
            <span>LibertyMap</span>
            <span className="tag">{t.prototype}</span>
          </a>
          <nav className="langs" aria-label={t.languages}>
            {LANGS.map((l) => (
              <button key={l} lang={l === 'sr' ? 'sr-Latn' : l} className={l === lang ? 'on' : ''} aria-pressed={l === lang} title={LANG_NAME[l]} aria-label={LANG_NAME[l]} onClick={() => setLang(l)}>{LANG_LABEL[l]}</button>
            ))}
          </nav>
        </div>
      </header>
      <div className="band"><div className="wrap"><Countdown variant="band" /></div></div>

      <main>
        <section className="hero" id="explore" data-theme="dark">
          <div className="wrap">
            <div className="hero-text">
              <p className="kicker">{t.heroKicker}</p>
              <h1>{t.heroTitle}</h1>
              <p className="lead">{t.heroLead}</p>
            </div>
            <div className="explore">
              <div className="globe-col">
                <Globe selected={selected} fillFor={fill} hatched={hatched} labelFor={label} onSelect={select} />
                <div className="legend" data-testid="legend">
                  <p className="label">{t.tfd}</p>
                  <ol>
                    {t.months.map((m, i) => <li key={m}><span className="sw" style={{ background: LEVEL_COLOURS[4 - i] }} />{m}</li>)}
                    <li><span className="sw" style={{ background: NO_DATA_COLOUR }} />{t.noData}</li>
                    <li><span className="sw hatch-sw" />{t.weakLaw}</li>
                  </ol>
                  <p className="notice" data-testid="weak-law-note">{t.weakLawNote}</p>
                </div>
              </div>
              <div className="panel" ref={panel}>
                <div className="search">
                  <label htmlFor="q" className="label">{t.search}</label>
                  <input id="q" type="search" value={query} placeholder={t.searchPlaceholder} autoComplete="off"
                    onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && matches[0]) select(matches[0].id) }} />
                  {query.trim() && (
                    <ul className="matches">
                      {matches.length ? matches.map((m) => <li key={m.id}><button onClick={() => select(m.id)}>{m.name}<span>{dateOf(m.id) ?? t.noData}</span></button></li>) : <li className="none">{t.searchNone}</li>}
                    </ul>
                  )}
                </div>
                {selected ? (
                  <CountryCard key={selected} iso3={selected} name={nameOf(selected)} onBack={() => select(null)} />
                ) : (
                  <div className="ranking" data-testid="ranking">
                    <h2 className="label">{t.earliest}</h2>
                    <p className="ranking-note">{t.rankingNote}</p>
                    <ol>{ranked.slice(0, 8).map((i) => <Row key={i} iso3={i} />)}</ol>
                    <h2 className="label">{t.latest}</h2>
                    <ol>{ranked.slice(-4).map((i) => <Row key={i} iso3={i} />)}</ol>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="idea" data-theme="light">
          <div className="wrap idea-grid">
            <figure className="video" data-testid="video-placeholder">
              <img src={danube} alt={t.videoAlt} width="1280" height="720" loading="lazy" />
              <figcaption><span className="play" aria-hidden="true" />{t.videoLabel}</figcaption>
            </figure>
            <div>
              <p className="kicker">{t.ideaKicker}</p>
              <h2>{t.ideaTitle}</h2>
              <ol className="steps">
                {t.steps.map(([h, p], i) => <li key={h}><span className="step-n">{String(i + 1).padStart(2, '0')}</span><div><h3>{h}</h3><p>{p}</p></div></li>)}
              </ol>
            </div>
          </div>
        </section>

        <section className="davos" data-theme="dark">
          <div className="wrap davos-grid">
            <figure>
              <img src={liberlandMap} alt={t.davosAlt} width="880" height="698" loading="lazy" />
              <figcaption>{t.davosCaption}</figcaption>
            </figure>
            <div>
              <p className="kicker">{t.davosKicker}</p>
              <h2>{t.davosTitle}</h2>
              <p className="lead">{t.davosText}</p>
              <Countdown variant="big" />
            </div>
          </div>
        </section>
      </main>

      <footer className="foot" data-theme="dark">
        <div className="wrap">
          <details>
            <summary>{t.aboutData}</summary>
            <p>{t.aboutText(fmtDate(manifest.retrievedAt.slice(0, 10), lang))}</p>
            <p>{t.method}</p>
          </details>
          <p className="small">{t.disclaimer}</p>
        </div>
      </footer>
    </I18n.Provider>
  )
}
