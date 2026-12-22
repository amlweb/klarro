import { Button, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link as RouterLink, useNavigate } from 'react-router'
import AddAdForm from '../components/AddAdForm'
import type { JobAd } from '../lib/types'

/** State passed to /ads after a successful extraction, to show a "Added" message there. */
export interface AddedAdState {
  added?: Pick<JobAd, 'id' | 'title' | 'company'>
}

export default function AddAdPage() {
  const navigate = useNavigate()

  const handleAdded = (ad: JobAd) => {
    const state: AddedAdState = { added: { id: ad.id, title: ad.title, company: ad.company } }
    navigate('/ads', { state })
  }

  return (
    <>
      <Button component={RouterLink} to="/ads" color="inherit" startIcon={<ArrowBackIcon />} sx={{ mb: 2, ml: -1, color: 'text.secondary' }}>
        Back to my ads
      </Button>
      <Typography variant="h4" component="h1" gutterBottom>
        Add a job ad
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4, maxWidth: 560 }}>
        Paste a link to the ad or its full text. Klarro reads it and saves the key facts.
      </Typography>
      <AddAdForm onAdded={handleAdded} />
    </>
  )
}
