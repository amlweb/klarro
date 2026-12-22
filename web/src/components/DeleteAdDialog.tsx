import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import { deleteJobAd } from '../lib/jobs'
import { adLabel } from '../lib/format'
import type { JobAd } from '../lib/types'

interface Props {
  ad: Pick<JobAd, 'id' | 'title' | 'company'>
  open: boolean
  onClose: () => void
  /** Called after the ad is deleted. */
  onDeleted: () => void
}

/** Asks "Delete this ad?" and deletes it after confirmation. */
export default function DeleteAdDialog({ ad, open, onClose, onDeleted }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const close = () => {
    if (busy) return
    setError(null)
    onClose()
  }

  async function handleDelete() {
    setBusy(true)
    setError(null)
    try {
      await deleteJobAd(ad.id)
      setBusy(false)
      onDeleted()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the ad. Please try again.')
      setBusy(false)
    }
  }

  const titleId = `delete-ad-title-${ad.id}`
  const textId = `delete-ad-text-${ad.id}`

  return (
    <Dialog open={open} onClose={close} aria-labelledby={titleId} aria-describedby={textId}>
      <DialogTitle id={titleId}>Delete this ad?</DialogTitle>
      <DialogContent>
        <DialogContentText id={textId}>
          “{adLabel(ad)}” will be removed from your list. You cannot undo this.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {/* Focus starts on "Cancel", so pressing Enter by accident does not delete. */}
        <Button onClick={close} disabled={busy} autoFocus>
          Cancel
        </Button>
        <Button onClick={handleDelete} color="error" variant="contained" loading={busy}>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  )
}
