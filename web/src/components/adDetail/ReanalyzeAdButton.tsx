import { useState } from 'react'
import { Button } from '@mui/material'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import type { JobAd } from '../../lib/types'
import ReanalyzeAdDialog from '../ReanalyzeAdDialog'

interface Props {
  ad: Pick<JobAd, 'id' | 'title' | 'company'>
  disabled?: boolean
  /** Called with the updated ad after Claude read it again. */
  onDone: (ad: JobAd) => void
}

/** An "Analyse again" button (detail view) that asks for confirmation first. */
export default function ReanalyzeAdButton({ ad, disabled = false, onDone }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button fullWidth startIcon={<AutorenewOutlinedIcon />} onClick={() => setOpen(true)} disabled={disabled}>
        Analyse again
      </Button>
      <ReanalyzeAdDialog
        ad={ad}
        open={open}
        onClose={() => setOpen(false)}
        onDone={(updated) => {
          setOpen(false)
          onDone(updated)
        }}
      />
    </>
  )
}
