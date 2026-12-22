import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import { reanalyzeAd } from '../lib/api'
import { adLabel } from '../lib/format'
import type { JobAd } from '../lib/types'

interface Props {
  ad: Pick<JobAd, 'id' | 'title' | 'company'>
  open: boolean
  onClose: () => void
  /** Called with the updated ad after Claude read it again. */
  onDone: (ad: JobAd) => void
}

/** Asks "Analyse this ad again?" and runs the extraction again after confirmation. */
export default function ReanalyzeAdDialog({ ad, open, onClose, onDone }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  // Stop waiting for the answer if the card goes away (e.g. the user leaves the page).
  useEffect(() => () => abortRef.current?.abort(), [])

  const close = () => {
    if (busy) return
    setError(null)
    onClose()
  }

  async function handleConfirm() {
    const controller = new AbortController()
    abortRef.current = controller
    setBusy(true)
    setError(null)
    try {
      const updated = await reanalyzeAd(ad.id, controller.signal)
      setBusy(false)
      onDone(updated)
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err instanceof Error ? err.message : 'Could not analyse the ad. Please try again.')
      setBusy(false)
    }
  }

  const titleId = `reanalyze-ad-title-${ad.id}`
  const textId = `reanalyze-ad-text-${ad.id}`

  return (
    <Dialog open={open} onClose={close} aria-labelledby={titleId} aria-describedby={textId}>
      <DialogTitle id={titleId}>Analyse this ad again?</DialogTitle>
      <DialogContent>
        <DialogContentText id={textId}>
          Claude will read “{adLabel(ad)}” again and replace the extracted details, including any
          corrections you made by hand. The application status and its timeline stay. This can take
          up to a minute.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {/* Focus starts on "Cancel": analysing again overwrites the user's corrections. */}
        <Button onClick={close} disabled={busy} autoFocus>
          Cancel
        </Button>
        <Button onClick={handleConfirm} variant="contained" loading={busy} loadingPosition="start">
          {busy ? 'Analysing…' : 'Analyse again'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
