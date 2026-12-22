import { useEffect, useState } from 'react'
import { getJobAd } from '../lib/jobs'
import type { JobAd } from '../lib/types'

/** The answer for one id. While `result.id` is not the current id, the ad is loading. */
interface Result {
  id: string
  ad: JobAd | null
  error: string | null
}

/**
 * Loads one ad. `ad` is null while loading, on error, or when the ad does not exist.
 * `setAd` replaces it after a change (status, edit, Analyse again), with no reload.
 */
export function useJobAd(id: string) {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    // Ignore the answer if the user leaves the page (or opens another ad) before it arrives.
    let active = true
    getJobAd(id)
      .then((ad) => active && setResult({ id, ad, error: null }))
      .catch((err: Error) => active && setResult({ id, ad: null, error: err.message }))
    return () => {
      active = false
    }
  }, [id])

  // Derived, not stored: no setState inside the effect before the request.
  const loading = result?.id !== id
  return {
    loading,
    ad: loading ? null : result.ad,
    error: loading ? null : result.error,
    setAd: (ad: JobAd) => setResult({ id, ad, error: null }),
  }
}
