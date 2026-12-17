import { useEffect, useMemo, useRef, useState } from 'react'
import { geoCentroid, geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import topo from '../data/world-110m.topo.json'
import { useI18n } from '../i18n'

export type CountryFeature = Feature<Geometry, { name: string }> & { id: string }
const fc = feature(topo as never, (topo as unknown as { objects: { countries: never } }).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>
export const countries = fc.features as CountryFeature[]
export const englishName = (iso3: string) => countries.find((c) => c.id === iso3)?.properties.name ?? iso3

/** Liberland, Gornja Siga, on the west bank of the Danube (45°46′N 18°53′E). */
const LIBERLAND: [number, number] = [18.883, 45.767]
const SIZE = 600
const R = SIZE / 2 - 6
const START: [number, number] = [-16, -38] // Europe in front
const SPIN_DEG_PER_S = 5

const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = {
  selected: string | null
  fillFor: (iso3: string) => string
  /** Countries drawn with a hatch over their colour. */
  hatched: Set<string>
  labelFor: (iso3: string) => string
  onSelect: (iso3: string) => void
}

export function Globe({ selected, fillFor, hatched, labelFor, onSelect }: Props) {
  const { t } = useI18n()
  const rot = useRef<[number, number]>([...START])
  const spinning = useRef(!reduceMotion())
  const target = useRef<{ from: [number, number]; to: [number, number]; t0: number } | null>(null)
  const pathEls = useRef(new Map<string, SVGPathElement>())
  const gratEl = useRef<SVGPathElement>(null)
  const selEl = useRef<SVGPathElement>(null)
  const pinEl = useRef<SVGGElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; r: [number, number]; moved: boolean } | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)

  const projection = useMemo(() => geoOrthographic().scale(R).translate([SIZE / 2, SIZE / 2]).clipAngle(90).precision(0.6), [])
  const path = useMemo(() => geoPath(projection), [projection])
  const graticule = useMemo(() => geoGraticule10(), [])
  const selectedFeature = selected ? countries.find((c) => c.id === selected) : undefined

  // Redraw by writing `d` directly: no React render per frame.
  const draw = () => {
    projection.rotate([rot.current[0], rot.current[1], 0])
    for (const c of countries) {
      const d = path(c) ?? ''
      pathEls.current.get(c.id)?.setAttribute('d', d)
      pathEls.current.get(`h:${c.id}`)?.setAttribute('d', d)
    }
    gratEl.current?.setAttribute('d', path(graticule) ?? '')
    selEl.current?.setAttribute('d', selectedFeature ? path(selectedFeature) ?? '' : '')
    if (pinEl.current) {
      const visible = geoDistance(LIBERLAND, [-rot.current[0], -rot.current[1]]) < Math.PI / 2 - 0.05
      const [x, y] = projection(LIBERLAND) ?? [0, 0]
      pinEl.current.setAttribute('transform', `translate(${x} ${y})`)
      pinEl.current.style.display = visible ? '' : 'none'
    }
  }

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
    const onMq = () => { if (mq?.matches) spinning.current = false }
    mq?.addEventListener('change', onMq)
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      if (target.current) {
        const k = Math.min(1, (now - target.current.t0) / 900)
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
        const { from, to } = target.current
        rot.current = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]
        if (k === 1) target.current = null
      } else if (spinning.current && !drag.current && !document.hidden) {
        rot.current = [rot.current[0] + (SPIN_DEG_PER_S * dt) / 1000, rot.current[1]]
      }
      draw()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); mq?.removeEventListener('change', onMq) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFeature])

  // Bring the selected country to the front.
  useEffect(() => {
    if (!selectedFeature) return
    spinning.current = false
    const [lon, lat] = geoCentroid(selectedFeature)
    let to0 = -lon
    const from = rot.current
    while (to0 - from[0] > 180) to0 -= 360
    while (to0 - from[0] < -180) to0 += 360
    const to: [number, number] = [to0, Math.max(-60, Math.min(60, -lat))]
    if (reduceMotion()) { rot.current = to; draw() } else target.current = { from: [...from], to, t0: performance.now() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, r: [...rot.current], moved: false }
    target.current = null
  }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
      if (!d.moved) return
      spinning.current = false
      const k = 0.35
      rot.current = [d.r[0] + dx * k, Math.max(-75, Math.min(75, d.r[1] - dy * k))]
      setTip(null)
    }
    const up = () => { setTimeout(() => { drag.current = null }, 0) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [])

  const hover = (e: React.PointerEvent, id: string) => {
    if (drag.current?.moved || e.pointerType === 'touch') return
    const b = wrap.current!.getBoundingClientRect()
    setTip({ x: e.clientX - b.left, y: e.clientY - b.top, text: labelFor(id) })
  }

  return (
    <div className="globe-wrap" ref={wrap}>
      <svg className="globe" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t.globeAria} onPointerDown={onPointerDown} onPointerLeave={() => setTip(null)}>
        <defs>
          <radialGradient id="ocean" cx="40%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#1b1c20" />
            <stop offset="100%" stopColor="#0d0d0f" />
          </radialGradient>
          <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(10,10,11,.75)" strokeWidth="1.6" />
          </pattern>
        </defs>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="url(#ocean)" className="sphere" />
        <path ref={gratEl} className="graticule" />
        {countries.map((c) => (
          <path
            key={c.id}
            ref={(el) => { if (el) pathEls.current.set(c.id, el); else pathEls.current.delete(c.id) }}
            data-iso3={c.id}
            className={`land${c.id === selected ? ' on' : ''}`}
            fill={fillFor(c.id)}
            onPointerMove={(e) => hover(e, c.id)}
            onClick={() => { if (!drag.current?.moved) onSelect(c.id) }}
          />
        ))}
        {countries.filter((c) => hatched.has(c.id)).map((c) => (
          <path key={`h:${c.id}`} ref={(el) => { if (el) pathEls.current.set(`h:${c.id}`, el); else pathEls.current.delete(`h:${c.id}`) }} className="hatch" fill="url(#hatch)" />
        ))}
        <path ref={selEl} className="selection" />
        <g ref={pinEl} className="pin" aria-hidden="true">
          <circle r="7" className="pin-halo" />
          <circle r="3.5" className="pin-dot" />
          <text x="11" y="4">{t.liberland}</text>
        </g>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} className="rim" />
      </svg>
      {tip && <div className="tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">{tip.text}</div>}
      <p className="globe-hint" aria-hidden="true">{t.globeHint}</p>
    </div>
  )
}
