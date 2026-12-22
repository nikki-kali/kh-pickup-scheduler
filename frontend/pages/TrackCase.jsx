// Kings Highway's own "Track a Case" page (user, 2026-12-22): KH clients are
// never sent to the AIM website to track cases. Same lookups as AIM's page
// (aim-website-v3 src/pages/TrackCase.jsx), against the shared aim-crm-backend,
// which only shows Kings Highway cases to this page. Served at /track-case.
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import MagneticButton from '../components/MagneticButton'
import CaseProgress from '../components/trackcase/CaseProgress'
import CaseUpdates from '../components/trackcase/CaseUpdates'
import { CONTACT, EASE_CONFIDENT, TRACK_CASE_API } from '../lib/constants'

const inputClass =
  'w-full rounded-xl border border-kh-teal/20 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate/70 transition-colors focus:border-kh-teal focus:outline-none focus:ring-2 focus:ring-kh-teal/30'

export default function TrackCase() {
  useEffect(() => {
    document.title = 'Track Your Case — Kings Highway Dental Laboratory'
  }, [])

  const [trackingCode, setTrackingCode] = useState('')
  const [caseNumber, setCaseNumber] = useState('')
  const [contact, setContact] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [error, setError] = useState('')
  const [errorFrom, setErrorFrom] = useState('number') // which form the error belongs under
  const [result, setResult] = useState(null)
  const [unsubscribeCode, setUnsubscribeCode] = useState(null)

  // Opens a case from its tracking code: the private link (?c=<code>, from a
  // lookup or an email) or the code typed into the form. ?u=<code> comes from
  // an email's "Stop emails" link and only shows the button, so an email
  // scanner opening it changes nothing.
  const openByCode = async (code, { unsub = null, typed = false, isCurrent = () => true } = {}) => {
    setStatus('loading')
    setError('')
    setErrorFrom(typed ? 'code' : 'number')
    try {
      const res = await fetch(`${TRACK_CASE_API}/link/${encodeURIComponent(code)}`)
      const data = await res.json().catch(() => ({}))
      if (!isCurrent()) return
      if (!res.ok) {
        setError(
          typed
            ? "We couldn't find that tracking code. Check it against your email, or look the case up by its number below."
            : data.error || "This tracking link isn't working anymore."
        )
        setStatus('error')
        return
      }
      setResult(data)
      setUnsubscribeCode(unsub)
      setStatus('success')
      if (typed && data.link) window.history.replaceState(null, '', `${window.location.pathname}?c=${encodeURIComponent(data.link)}`)
    } catch {
      if (!isCurrent()) return
      setError('Something went wrong on our end. Please try again in a moment.')
      setStatus('error')
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('c')
    if (!code) return
    let cancelled = false
    openByCode(code, { unsub: params.get('u'), isCurrent: () => !cancelled })
    return () => {
      cancelled = true
    }
    // Runs once, on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCodeSubmit = (e) => {
    e.preventDefault()
    if (trackingCode.trim()) openByCode(trackingCode.trim(), { typed: true })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!caseNumber.trim() || !contact.trim()) return
    setErrorFrom('number')
    setStatus('loading')
    setError('')
    try {
      const res = await fetch(TRACK_CASE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseNumber: caseNumber.trim(), contact: contact.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || "We couldn't find a matching case.")
        setStatus('error')
        return
      }
      setResult(data)
      setUnsubscribeCode(null)
      setStatus('success')
      // Put the case's private link in the address bar so it can be bookmarked.
      if (data.link) window.history.replaceState(null, '', `${window.location.pathname}?c=${encodeURIComponent(data.link)}`)
    } catch {
      setError('Something went wrong on our end. Please try again in a moment.')
      setStatus('error')
    }
  }

  const searchAgain = () => {
    setResult(null)
    setUnsubscribeCode(null)
    setStatus('idle')
    setError('')
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname)
  }

  return (
    <div className="min-h-screen pb-24">
      <section className="mx-auto max-w-3xl px-4 pb-10 pt-16 text-center">
        <a href="https://khdentallab.com/" aria-label="Kings Highway Dental Laboratory home">
          <img src="/brand/kh-dental-logo.png" alt="Kings Highway Dental Laboratory" className="mx-auto mb-6 h-16 w-auto" />
        </a>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_CONFIDENT }}
          className="font-data text-xs uppercase tracking-widest text-kh-teal"
        >
          Track Your Case
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE_CONFIDENT }}
          className="mt-3 font-display text-[clamp(2rem,5vw,3rem)] font-semibold text-kh-deep"
        >
          See where your case stands.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE_CONFIDENT }}
          className="mx-auto mt-4 max-w-xl text-slate"
        >
          Enter the tracking code from your email, or your case number and the email or phone number on file, to
          see its current production stage and estimated date.
        </motion.p>
      </section>

      <section className="mx-auto max-w-xl px-4">
        <div className="rounded-2xl border border-kh-teal/10 bg-white p-8 shadow-sm sm:p-10">
          {status === 'success' && result ? (
            <>
              <CaseProgress result={result} />
              <CaseUpdates result={result} unsubscribeCode={unsubscribeCode} />
              <button
                type="button"
                onClick={searchAgain}
                className="mt-8 text-sm font-medium text-kh-deep underline underline-offset-2 hover:text-kh-teal"
              >
                Look up another case
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-6 text-left">
              <form onSubmit={handleCodeSubmit} className="flex flex-col gap-3">
                <div>
                  <label htmlFor="trackingCode" className="mb-1.5 block text-sm font-medium text-ink">
                    Tracking Code
                  </label>
                  <div className="flex gap-3">
                    <input
                      id="trackingCode"
                      type="text"
                      value={trackingCode}
                      onChange={(e) => setTrackingCode(e.target.value)}
                      placeholder="e.g. K7Q2X-9XTM4"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className={`${inputClass} font-data uppercase tracking-wider`}
                    />
                    <button
                      type="submit"
                      disabled={status === 'loading' || !trackingCode.trim()}
                      className="shrink-0 rounded-xl bg-kh-teal px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      Track
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-slate">It&rsquo;s in the email we send once your case is logged in at the lab.</p>
                  {status === 'error' && errorFrom === 'code' && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                      {error}
                    </p>
                  )}
                </div>
              </form>

              <div className="flex items-center gap-3 text-xs text-slate" aria-hidden="true">
                <span className="h-px flex-1 bg-kh-teal/20" />
                or use your case number
                <span className="h-px flex-1 bg-kh-teal/20" />
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="caseNumber" className="mb-1.5 block text-sm font-medium text-ink">
                    Case Number*
                  </label>
                  <input
                    id="caseNumber"
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder="e.g. 10150"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact" className="mb-1.5 block text-sm font-medium text-ink">
                    Email or Phone on File*
                  </label>
                  <input
                    id="contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@practice.com or (555) 123-4567"
                    className={inputClass}
                  />
                </div>

                {status === 'error' && errorFrom === 'number' && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}

                <MagneticButton type="submit" disabled={status === 'loading'} className="mt-2 self-start text-sm">
                  {status === 'loading' ? 'Looking up…' : 'Track Case'}
                </MagneticButton>

                <p className="mt-2 text-xs text-slate">
                  Can&rsquo;t find your case? Call us at{' '}
                  <a href={CONTACT.phoneHref} className="font-medium text-kh-deep underline">
                    {CONTACT.phone}
                  </a>{' '}
                  or email{' '}
                  <a href={`mailto:${CONTACT.digitalEmail}`} className="font-medium text-kh-deep underline">
                    {CONTACT.digitalEmail}
                  </a>
                  .
                </p>
              </form>
            </div>
          )}
        </div>

        <div className="mt-8 text-sm text-slate">
          <h2 className="font-display text-lg font-semibold text-kh-deep">How case tracking works</h2>
          <p className="mt-2">
            When you schedule a pickup with us online, we email you each case&rsquo;s number, private link and tracking
            code once it&rsquo;s logged in at the lab, then again whenever it moves to the next step.
          </p>
          <p className="mt-2">
            You can also look a case up by its number. The lookup matches it against the email or phone number on
            file, so only your practice can see the case. It shows the current production stage and the estimated
            date.
          </p>
          <p className="mt-2">
            Once you&rsquo;ve found a case, the page gives you a private link to it. Bookmark it or share it with your
            team to check back without typing anything.
          </p>
          <p className="mt-2">
            To send a new case,{' '}
            <a href="/" className="font-medium text-kh-deep hover:underline">
              schedule a pickup
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  )
}
