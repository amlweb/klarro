import type { JobAd } from './types'

/** What the salary numbers are per, as the extraction schema allows them. */
export const SALARY_PERIODS = ['hour', 'day', 'month', 'year'] as const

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
  const known = (SALARY_PERIODS as readonly string[]).includes(period ?? '')
  return period && known ? `${parts} / ${period}` : parts
}

/**
 * Reads an amount typed by the user. '' means "no value"; undefined means "not a valid amount".
 * "15 000", "15,000" and "15.000" are thousands (the app itself shows "15,000"); "37,50" and "37.5" are decimals.
 */
export function parseAmount(text: string): number | null | undefined {
  let clean = text.replace(/\s/g, '')
  if (clean === '') return null
  clean = /^\d{1,3}([.,]\d{3})+$/.test(clean) ? clean.replace(/[.,]/g, '') : clean.replace(',', '.')
  const value = Number(clean)
  return Number.isFinite(value) && value >= 0 ? value : undefined
}
