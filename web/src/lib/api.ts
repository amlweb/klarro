import { supabase } from './supabase'
import type { JobAd } from './types'

/** Body of POST /api/ads/extract: exactly one of `url` or `text`. */
export type ExtractInput = { url: string } | { text: string }

/** An error whose message is safe to show to the user. */
export class ApiError extends Error {}

const API_URL = import.meta.env.VITE_API_URL

/** POSTs to our server with the user's token and returns the saved ad, or throws an ApiError. */
async function postForAd(path: string, body: unknown, signal?: AbortSignal): Promise<JobAd> {
  // Read the session now, not from React state: supabase-js refreshes the token when it expires.
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new ApiError('You are signed out. Please sign in again.')

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ApiError('Could not reach the server. Is it running?')
  }

  const answer: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const message =
      answer && typeof answer === 'object' && 'error' in answer && typeof answer.error === 'string'
        ? answer.error
        : `The server answered with HTTP ${res.status}.`
    throw new ApiError(message)
  }
  return answer as JobAd
}

/**
 * Sends a job ad (link or text) to the server, which extracts the fields with Claude
 * and saves the ad. Returns the saved row.
 */
export function extractAd(input: ExtractInput, signal?: AbortSignal): Promise<JobAd> {
  return postForAd('/api/ads/extract', input, signal)
}

/**
 * Asks the server to run the extraction again for a saved ad. It replaces the extracted fields
 * (also the user's corrections) and keeps the application status. Returns the updated row.
 */
export function reanalyzeAd(id: string, signal?: AbortSignal): Promise<JobAd> {
  return postForAd(`/api/ads/${encodeURIComponent(id)}/reanalyze`, {}, signal)
}
