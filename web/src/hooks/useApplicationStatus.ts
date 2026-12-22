import { useState } from 'react'
import { updateApplicationStatus } from '../lib/jobs'
import type { ApplicationStatus, JobAd } from '../lib/types'

/**
 * Changes the application status of one ad, one request at a time.
 * Every control that changes the status of this ad (the chip, Archive in the ⋮ menu)
 * must use the same hook, so `busy` blocks them all while a request runs and
 * the answers cannot arrive out of order.
 */
export function useApplicationStatus(
  ad: Pick<JobAd, 'id' | 'application_status'>,
  onChange: (updated: JobAd, previous: ApplicationStatus) => void,
) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function setStatus(status: ApplicationStatus) {
    if (busy || status === ad.application_status) return
    const previous = ad.application_status
    setBusy(true)
    setError(null)
    try {
      onChange(await updateApplicationStatus(ad.id, status), previous)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change the status.')
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, clearError: () => setError(null), setStatus }
}

/** What useApplicationStatus returns, for components that get it from their parent. */
export type ApplicationStatusControl = ReturnType<typeof useApplicationStatus>
