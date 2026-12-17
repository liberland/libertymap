import { useEffect, useState } from 'react'
import { remaining } from '../engine/countdown'
import { useI18n } from '../i18n'

/** Countdown to the opening of the World Economic Forum in Davos. `band`: one line for the top bar; `big`: the Davos section. */
export function Countdown({ variant }: { variant: 'band' | 'big' }) {
  const { t } = useI18n()
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), variant === 'big' ? 1000 : 30000)
    return () => clearInterval(id)
  }, [variant])
  const r = remaining(now)
  const cell = (n: number, l: string, pad = true) => (
    <span className="cd-cell"><b>{pad ? String(n).padStart(2, '0') : n}</b><i>{l}</i></span>
  )
  return (
    <div className={`countdown ${variant}`} data-testid={`countdown-${variant}`}>
      <span className="cd-label">{t.countdownLabel}</span>
      {/* Screen readers get a calm label instead of a ticking region. */}
      <span className="cd" role="timer" aria-label={`${t.countdownLabel} ${r.days} ${t.days}`}>
        {cell(r.days, t.days, false)}{cell(r.hours, t.hours)}{cell(r.minutes, t.minutes)}{variant === 'big' && cell(r.seconds, t.seconds)}
      </span>
      <span className="cd-dates">{t.davosDates}</span>
    </div>
  )
}
