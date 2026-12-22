import { motion } from 'framer-motion'
import { EASE_CONFIDENT } from '../../lib/constants'

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

function formatDate(value) {
  if (!value) return null
  return DATE_FORMAT.format(new Date(value))
}

// 'Received at Lab' is deliberately not its own stage here — a case only
// exists once its pickup has been received, so that moment and the
// production stage list's own first entry ("Case Received") below are the
// same real-world event. Showing both read as a redundant duplicate.
const PICKUP_STAGES = ['Pickup Requested', 'Pickup Dispatched']
const PICKUP_ORDER = { requested: 0, dispatched: 1, received: 2 }

// Only rendered when the case originated from a Schedule Pickup request
// (the backend omits `pickup` entirely otherwise). Same lifecycle as the
// internal CRM's own Case Detail timeline, restyled to match this page's
// stage list below it rather than a separate look.
function PickupProgress({ pickup }) {
  if (!pickup) return null
  const currentIndex = PICKUP_ORDER[pickup.status] ?? -1
  const timestamps = [pickup.requestedAt, pickup.dispatchedAt]
  const scheduledDate = formatDate(pickup.scheduledDate)

  return (
    <div className="mb-8 border-b border-kh-teal/15 pb-8">
      <p className="font-data text-xs uppercase tracking-widest text-slate">Pickup</p>
      <div className="mt-4 flex flex-col gap-0">
        {PICKUP_STAGES.map((stage, i) => {
          const done = i < currentIndex
          const active = i === currentIndex
          const ts = formatDate(timestamps[i])

          return (
            <motion.div
              key={stage}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: EASE_CONFIDENT }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-data text-[10px] font-medium transition-colors ${
                    done
                      ? 'bg-kh-teal text-white'
                      : active
                        ? 'border-2 border-kh-teal text-kh-deep'
                        : 'border border-kh-teal/20 text-slate'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </div>
                {i < PICKUP_STAGES.length - 1 && (
                  <div className={`w-px flex-1 ${done ? 'bg-kh-teal' : 'bg-kh-teal/15'}`} style={{ minHeight: 20 }} />
                )}
              </div>
              <div className="pb-5">
                <p className={`text-sm font-medium ${active ? 'text-kh-deep' : done ? 'text-ink' : 'text-slate'}`}>
                  {stage}
                </p>
                {ts && <p className="text-xs text-slate">{ts}</p>}
              </div>
            </motion.div>
          )
        })}
      </div>
      {scheduledDate && (
        <p className="mt-1 text-xs text-slate">
          Scheduled: {scheduledDate}
          {pickup.scheduledWindow ? ` · ${pickup.scheduledWindow}` : ''}
        </p>
      )}
    </div>
  )
}

// `stages` is the full ordered lifecycle (from the backend, so the frontend
// never has its own copy to drift out of sync with routes/cases.js). Steps
// at or before the case's current stage read as complete; the current one
// is highlighted; anything after is upcoming.
export default function CaseProgress({ result }) {
  const currentIndex = result.stages.indexOf(result.status)
  const dueDate = formatDate(result.dueDate)
  const estCompletionDate = formatDate(result.estCompletionDate)

  return (
    <div className="text-left">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-data text-xs uppercase tracking-widest text-slate">
          Case {result.caseNumber}
          {result.patientInitials && <span className="normal-case tracking-normal"> · patient {result.patientInitials}</span>}
        </p>
        {dueDate && (
          <p className="font-data text-xs uppercase tracking-widest text-kh-deep">Due {dueDate}</p>
        )}
      </div>
      <h2 className="mt-2 font-display text-2xl font-semibold text-kh-deep">
        {result.onHold ? 'On hold' : result.status}
      </h2>
      {estCompletionDate && (
        <p className="mt-1 text-sm text-slate">
          {result.estimateLabel || 'Estimated completion'} {estCompletionDate}
        </p>
      )}
      {result.notice && (
        <p className="mt-4 rounded-xl border border-amber-300/60 bg-amber-50/80 px-4 py-3 text-sm text-ink" role="note">
          {result.notice}
        </p>
      )}

      <PickupProgress pickup={result.pickup} />

      <div className="mt-8 flex flex-col gap-0">
        {result.stages.map((stage, i) => {
          // The last step, once reached, is finished rather than in progress.
          const last = i === result.stages.length - 1
          const done = currentIndex >= 0 && (i < currentIndex || (last && i === currentIndex))
          const active = i === currentIndex && !done
          const historyEntry = result.history?.find((h) => h.stage === stage)

          return (
            <motion.div
              key={stage}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: EASE_CONFIDENT }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-data text-[11px] font-medium transition-colors ${
                    done
                      ? 'bg-kh-teal text-white'
                      : active
                        ? 'border-2 border-kh-teal text-kh-deep'
                        : 'border border-kh-teal/20 text-slate'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </div>
                {i < result.stages.length - 1 && (
                  <div className={`w-px flex-1 ${done ? 'bg-kh-teal' : 'bg-kh-teal/15'}`} style={{ minHeight: 28 }} />
                )}
              </div>
              <div className="pb-7">
                <p className={`text-sm font-medium ${active ? 'text-kh-deep' : done ? 'text-ink' : 'text-slate'}`}>
                  {stage}
                </p>
                {historyEntry?.changedAt && (
                  <p className="text-xs text-slate">{formatDate(historyEntry.changedAt)}</p>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
