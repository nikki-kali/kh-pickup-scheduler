// Local dev version of lib/constants.snippet.js, wired up so the components
// actually run in this scratch frontend. When copying this package into
// KH's real site repo, merge constants.snippet.js into KH's own
// src/lib/constants.js instead of using this file.

export const SCHEDULE_PICKUP_URL = '/contact#schedule-pickup'

export const CONTACT = {
  phone: '(718) 331-2241',
  phoneHref: 'tel:+17183312241',
  digitalEmail: 'digital@khdentallab.com',
  address: 'Kings Highway Dental Laboratory street address',
}

// Points at aim-crm-backend (the shared CRM both AIM and Kings Highway
// report into — see PickupScheduler.jsx's brand: 'Kings Highway' field)
// rather than the standalone backend/ in this package, which is no longer
// used in production. Override with VITE_WEB_LEADS_API in a .env.local for
// local dev against a different backend.
export const WEB_LEADS_API =
  import.meta.env.VITE_WEB_LEADS_API || 'https://aim-crm-backend.onrender.com/api/web-leads'

// Email-verification gate used before a pickup can be submitted — same host
// as WEB_LEADS_API, both with permissive CORS for browser requests.
export const VERIFY_EMAIL_REQUEST_API =
  import.meta.env.VITE_VERIFY_EMAIL_REQUEST_API || 'https://aim-crm-backend.onrender.com/api/verify-email/request'
export const VERIFY_EMAIL_CONFIRM_API =
  import.meta.env.VITE_VERIFY_EMAIL_CONFIRM_API || 'https://aim-crm-backend.onrender.com/api/verify-email/confirm'

// Kings Highway's Privacy Policy. Left null until the policy is approved and
// published on khdentallab.com: the live site has no privacy page yet, and a
// link to a missing page would break. Set it to the policy's full URL (for
// example 'https://khdentallab.com/privacy') to show the link.
export const PRIVACY_URL = null

// The main Kings Highway site, linked from the pickup page so visitors can get
// back to it. Same tab, like every KH link.
export const MAIN_SITE_URL = 'https://khdentallab.com/'

// KH's own Track a Case page in this app. Same tab, like every KH link.
export const TRACK_CASE_URL = '/track-case'

export const EASE_CONFIDENT = [0.16, 1, 0.3, 1]

// Case tracking (pages/TrackCase.jsx): the same aim-crm-backend endpoints the
// AIM site uses. The backend only shows Kings Highway cases to this page
// (it checks the request's origin), and never sends KH clients to the AIM site.
export const TRACK_CASE_API =
  import.meta.env.VITE_TRACK_CASE_API || 'https://aim-crm-backend.onrender.com/api/track-case'
export const VERIFY_EMAIL_API =
  import.meta.env.VITE_VERIFY_EMAIL_API || 'https://aim-crm-backend.onrender.com/api/verify-email'
