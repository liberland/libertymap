import { useEffect, useState } from 'react'
import { fetchVisitorCount, gaEnabled, setConsent, storedConsent } from '../analytics'
import { fmtNumber, useI18n } from '../i18n'

/** Asks before Google Analytics loads (it sets cookies). Shown only when GA is configured and the visitor has not chosen yet;
 *  the footer link opens it again so the choice can be changed. */
export function ConsentBanner() {
  const { t } = useI18n()
  const [open, setOpen] = useState(() => gaEnabled && storedConsent() === null)
  useEffect(() => {
    const reopen = () => setOpen(true)
    window.addEventListener('libertymap:consent', reopen)
    return () => window.removeEventListener('libertymap:consent', reopen)
  }, [])
  if (!gaEnabled || !open) return null
  const choose = (c: 'granted' | 'denied') => { setConsent(c); setOpen(false) }
  return (
    <div className="consent" role="dialog" aria-live="polite" aria-label={t.privacySettings} data-testid="consent" data-theme="dark">
      <p>{t.consentText}</p>
      <div className="consent-actions">
        <button className="consent-no" onClick={() => choose('denied')}>{t.consentDecline}</button>
        <button className="consent-yes" onClick={() => choose('granted')}>{t.consentAccept}</button>
      </div>
    </div>
  )
}

/** "12,345 visitors so far" from GoatCounter's public counter, and the link back to the analytics choice. */
export function VisitorCount() {
  const { t, lang } = useI18n()
  const [n, setN] = useState<number | null>(null)
  useEffect(() => { fetchVisitorCount().then(setN) }, [])
  if (n === null && !gaEnabled) return null
  return (
    <p className="small visitors" data-testid="visitors">
      {n !== null && <span>{t.visitors(fmtNumber(n, lang, 0))}</span>}
      {gaEnabled && <button className="link" onClick={() => window.dispatchEvent(new Event('libertymap:consent'))}>{t.privacySettings}</button>}
    </p>
  )
}
