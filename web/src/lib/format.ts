import type { JobAd } from './types'

const periodLabel: Record<string, string> = {
  hour: 'hour',
  day: 'day',
  month: 'month',
  year: 'year',
}

// Up to 2 decimals, for hourly or daily rates like 37.50.
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** "15,000 – 20,000 PLN / month", "From 15,000 PLN", or null when the ad has no salary. */
export function formatSalary(ad: Pick<JobAd, 'salary_min' | 'salary_max' | 'salary_currency' | 'salary_period'>) {
  const { salary_currency: currency, salary_period: period } = ad
  // The AI may swap the range, so sort it: "20,000 – 15,000" becomes "15,000 – 20,000".
  let [min, max] = [ad.salary_min, ad.salary_max]
  if (min != null && max != null && min > max) [min, max] = [max, min]
  if (min == null && max == null) return null

  let amount: string
  if (min != null && max != null) amount = min === max ? number.format(min) : `${number.format(min)} – ${number.format(max)}`
  else if (min != null) amount = `From ${number.format(min)}`
  else amount = `Up to ${number.format(max!)}`

  const parts = [amount, currency].filter(Boolean).join(' ')
  return period && periodLabel[period] ? `${parts} / ${periodLabel[period]}` : parts
}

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
