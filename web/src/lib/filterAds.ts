import type { ApplicationStatus, JobAd } from './types'
import { workModeStyle } from './workMode'

/** Search starts after this many characters, so 1–2 letters do not hide almost everything. */
export const MIN_QUERY_LENGTH = 3

export interface AdFilters {
  query: string
  statuses: ApplicationStatus[]
}

export const EMPTY_FILTERS: AdFilters = { query: '', statuses: [] }

/** Lower case, without Polish (and other) accents: "Kraków" and "krakow" match. */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ł/g, 'l')
}

/** True when the query is long enough to be used. */
export function isSearching(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH
}

/** True when the search or the status filter is in use. */
export function hasActiveFilters(f: AdFilters): boolean {
  return isSearching(f.query) || f.statuses.length > 0
}

/** Words for the work mode, so a search for "remote", "on-site" or "onsite" finds those ads. */
function workModeWords(ad: JobAd): string | null {
  if (!ad.work_mode || ad.work_mode === 'unknown') return null
  return `${workModeStyle[ad.work_mode].label} ${ad.work_mode}`
}

/** The text the search looks in. */
function searchText(ad: JobAd): string {
  return normalize(
    [
      ad.company,
      ad.title,
      ad.location,
      workModeWords(ad),
      ...ad.contract_types,
      ...ad.tech_requirements,
      ...ad.nice_to_have,
    ]
      .filter(Boolean)
      .join(' '),
  )
}

/**
 * Keeps the ads that match:
 * - query (3+ characters): every word appears in company, title, location, work mode,
 *   contract types or skills
 * - statuses: the ad has one of the chosen statuses
 */
export function filterAds(ads: JobAd[], f: AdFilters): JobAd[] {
  const words = isSearching(f.query) ? normalize(f.query).split(/\s+/).filter(Boolean) : []

  return ads.filter((ad) => {
    if (f.statuses.length && !f.statuses.includes(ad.application_status)) return false
    if (words.length) {
      const text = searchText(ad)
      if (!words.every((w) => text.includes(w))) return false
    }
    return true
  })
}

// --- URL: the search and filter live in the query string, so they survive going to Details and back. ---

const STATUSES: ApplicationStatus[] = ['new', 'applied', 'in_progress', 'waiting', 'rejected', 'archived']

export function filtersFromParams(params: URLSearchParams): AdFilters {
  return {
    query: params.get('q') ?? '',
    statuses: params.getAll('status').filter((s): s is ApplicationStatus => STATUSES.includes(s as ApplicationStatus)),
  }
}

/** Writes the filters into a copy of `params`, keeping other keys (such as `view`). */
export function filtersToParams(params: URLSearchParams, f: AdFilters): URLSearchParams {
  const next = new URLSearchParams(params)
  next.delete('q')
  next.delete('status')
  if (f.query.trim()) next.set('q', f.query)
  f.statuses.forEach((s) => next.append('status', s))
  return next
}
