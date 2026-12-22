import type { JobAd } from './types'

/** State passed to /ads after a successful extraction, to show an "Added" message there. */
export interface AddedAdState {
  added?: Pick<JobAd, 'id' | 'title' | 'company'>
}

/** State passed to /ads after a delete on the detail view, to show a "Deleted" message there. */
export interface DeletedAdState {
  deleted?: { label: string }
}

/**
 * Router state passed when opening an ad from the list, so the detail page can go back
 * to the same list: the same tab, search and status filter (they live in the query string).
 */
export interface FromListState {
  /** The list URL to return to, e.g. "/ads?view=archived&q=react". */
  listUrl?: string
}

/** The list URL from router state, or plain "/ads" (e.g. when the detail page was opened directly). */
export function listUrlFrom(state: unknown): string {
  const url = (state as FromListState | null)?.listUrl
  // Only accept our own list path, never an arbitrary URL from state.
  return typeof url === 'string' && (url === '/ads' || url.startsWith('/ads?')) ? url : '/ads'
}
