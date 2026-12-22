import type { JobAd } from './types'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** "22 Dec 2026" */
export function formatDate(iso: string) {
  return date.format(new Date(iso))
}

/**
 * A short name for an ad in labels, dialogs and messages: "Frontend Developer at Acme".
 * Falls back to whatever is known, so it is never empty.
 */
export function adLabel(ad: Pick<JobAd, 'title' | 'company'> & { source_url?: string | null }) {
  if (ad.title && ad.company) return `${ad.title} at ${ad.company}`
  return ad.company ?? ad.title ?? ad.source_url ?? 'Untitled ad'
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** "22 Dec 2026, 14:05" */
export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso))
}

/** "3 days", "1 day", "5 hours", "less than an hour": the time between two moments. */
export function formatDuration(fromIso: string, toIso: string) {
  const hours = Math.floor((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 3_600_000)
  if (hours < 1) return 'less than an hour'
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`
  const days = Math.floor(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'}`
}
