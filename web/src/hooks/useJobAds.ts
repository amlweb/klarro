import { useEffect, useState } from 'react'
import { listJobAds } from '../lib/jobs'
import type { JobAd } from '../lib/types'

/** Loads the user's ads once, and keeps the list in step with changes made on this page. */
export function useJobAds() {
  const [ads, setAds] = useState<JobAd[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Ignore the answer if the user leaves the page before it arrives.
    let active = true
    listJobAds()
      .then((data) => active && setAds(data))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return {
    ads,
    loading,
    error,
    /** Puts the updated ad in place of the old one. */
    replaceAd: (updated: JobAd) => setAds((current) => current.map((a) => (a.id === updated.id ? updated : a))),
    /** Takes the ad out of the list, e.g. after a delete. */
    removeAd: (removed: JobAd) => setAds((current) => current.filter((a) => a.id !== removed.id)),
  }
}
