import { useState } from 'react'
import { Button } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import type { JobAd } from '../../lib/types'
import DeleteAdDialog from '../DeleteAdDialog'

interface Props {
  ad: Pick<JobAd, 'id' | 'title' | 'company'>
  /** Called after the ad is deleted. */
  onDeleted: () => void
}

/** A "Delete ad" button that asks for confirmation first. */
export default function DeleteAdButton({ ad, onDeleted }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button color="error" fullWidth startIcon={<DeleteOutlineIcon />} onClick={() => setOpen(true)}>
        Delete ad
      </Button>
      <DeleteAdDialog ad={ad} open={open} onClose={() => setOpen(false)} onDeleted={onDeleted} />
    </>
  )
}
