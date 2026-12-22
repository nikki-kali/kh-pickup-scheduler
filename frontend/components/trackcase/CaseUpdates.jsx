import { useState } from 'react'
import { TRACK_CASE_API, VERIFY_EMAIL_API } from '../../lib/constants'

const inputClass =
  'w-full rounded-xl border border-kh-teal/20 bg-white/70 px-4 py-3 text-sm text-ink placeholder:text-slate/70 transition-colors focus:border-kh-teal focus:outline-none focus:ring-2 focus:ring-kh-teal/30'
const buttonClass =
  'rounded-xl bg-kh-teal px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-kh-deep disabled:opacity-60'

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Something went wrong on our end. Please try again in a moment.')
  return data
}

// Everything under a case that came from a private link: copy the link, ask
// for email updates, or (arriving from an email's "Stop emails" link) stop
// them. `link` is the case's private code; `unsubscribeCode` is only set when
// the page was opened with ?u=.
export default function CaseUpdates({ result, unsubscribeCode }) {
  const link = result.link
  if (!link) return null
  return (
    <div className="mt-2 flex flex-col gap-6 border-t border-kh-teal/15 pt-6">
      {unsubscribeCode && <StopEmails code={unsubscribeCode} />}
      <CopyLink link={link} code={result.code} />
      {result.canSubscribe && !unsubscribeCode && <EmailUpdates link={link} caseNumber={result.caseNumber} />}
    </div>
  )
}

function CopyLink({ link, code }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}?c=${encodeURIComponent(link)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      window.prompt('Copy this link:', url)
    }
  }
  return (
    <div>
      {code && (
        <p className="mb-2 text-sm text-ink">
          Tracking code: <span className="font-data font-semibold tracking-wider">{code}</span>
        </p>
      )}
      <p className="text-sm text-slate">
        This page has a private link to this case. Bookmark it or share it with your team. Anyone with the link
        {code ? ' or the tracking code' : ''} can see the case&rsquo;s progress.
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-2 text-sm font-medium text-kh-deep underline underline-offset-2 hover:text-kh-teal"
      >
        {copied ? 'Link copied' : 'Copy link to this case'}
      </button>
    </div>
  )
}

function EmailUpdates({ link, caseNumber }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email') // email | code | done
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const subscribe = async (verifyToken) => {
    const data = await postJson(`${TRACK_CASE_API}/subscribe`, { link, email: email.trim(), verifyToken })
    if (data.codeRequired) {
      setStep('code')
      return
    }
    setStep('done')
  }

  const onEmail = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    setError('')
    try {
      await subscribe()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const onCode = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setError('')
    try {
      const { token } = await postJson(`${VERIFY_EMAIL_API}/confirm`, { email: email.trim(), code: code.trim() })
      await subscribe(token)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (step === 'done') {
    return (
      <p className="text-sm text-ink" role="status">
        We&rsquo;ll email <span className="font-medium">{email.trim()}</span> each time case {caseNumber} moves to its
        next step. Each email has a link to stop them.
      </p>
    )
  }

  return (
    <form onSubmit={step === 'email' ? onEmail : onCode} className="flex flex-col gap-3" noValidate>
      <div>
        <p className="text-sm font-medium text-ink">Get an email when this case moves</p>
        <p className="mt-1 text-xs text-slate">One email per step: in production, ready to ship, shipped, or on hold.</p>
      </div>
      {step === 'email' ? (
        <div>
          <label htmlFor="tc-updates-email" className="sr-only">
            Email for updates
          </label>
          <input
            id="tc-updates-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@practice.com"
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'tc-updates-error' : undefined}
            className={inputClass}
          />
        </div>
      ) : (
        <div>
          <label htmlFor="tc-updates-code" className="mb-1.5 block text-sm text-slate">
            We sent a 6-digit code to {email.trim()}. Enter it to confirm.
          </label>
          <input
            id="tc-updates-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? 'tc-updates-error' : undefined}
            className={inputClass}
          />
        </div>
      )}
      {error && (
        <p id="tc-updates-error" role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? 'Working…' : step === 'email' ? 'Email me updates' : 'Confirm'}
        </button>
        {step === 'code' && (
          <button
            type="button"
            onClick={() => {
              setStep('email')
              setCode('')
              setError('')
            }}
            className="text-sm font-medium text-kh-deep underline underline-offset-2 hover:text-kh-teal"
          >
            Use a different email
          </button>
        )}
      </div>
    </form>
  )
}

function StopEmails({ code }) {
  const [state, setState] = useState('idle') // idle | busy | done | error
  const [error, setError] = useState('')
  const stop = async () => {
    setState('busy')
    setError('')
    try {
      await postJson(`${TRACK_CASE_API}/unsubscribe`, { u: code })
      setState('done')
    } catch (err) {
      setError(err.message)
      setState('error')
    }
  }
  if (state === 'done') {
    return (
      <p className="text-sm text-ink" role="status">
        Done. You won&rsquo;t get any more of these emails.
      </p>
    )
  }
  return (
    <div>
      <p className="text-sm text-ink">Stop getting these case emails from us?</p>
      <button type="button" onClick={stop} disabled={state === 'busy'} className={`${buttonClass} mt-2`}>
        {state === 'busy' ? 'Working…' : 'Stop these emails'}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
