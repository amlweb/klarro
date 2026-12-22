import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { listJobAds } from '../lib/jobs'
import type { JobAd } from '../lib/types'
import type { AddedAdState } from './AddAdPage'

const workModeLabel: Record<string, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  unknown: 'Unknown',
}

export default function JobAdsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [ads, setAds] = useState<JobAd[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Set by AddAdPage after a successful extraction.
  const [added, setAdded] = useState((location.state as AddedAdState | null)?.added ?? null)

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

  useEffect(() => {
    // Clear the history state, so a page refresh does not show the "Added" message again.
    if (location.state) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  return (
    <>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          My job applications
        </Typography>
        <Button component={RouterLink} to="/ads/new" variant="contained" startIcon={<AddIcon />}>
          Add ad
        </Button>
      </Stack>

      {added && (
        <Alert severity="success" onClose={() => setAdded(null)} sx={{ mb: 3 }}>
          Added: {added.title ?? 'Untitled ad'}
          {added.company ? ` at ${added.company}` : ''}
        </Alert>
      )}

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      {!loading && !error && ads.length === 0 && (
        <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
          <Typography>No job ads yet.</Typography>
          <Typography variant="body2">Click "Add ad" and paste a link or the text of an ad.</Typography>
        </Box>
      )}

      <Stack spacing={2}>
        {ads.map((ad) => (
          <Card key={ad.id} variant="outlined">
            <CardContent>
              <Typography variant="h6" component="h2">
                {ad.title ?? ad.source_url ?? 'Untitled ad'}
              </Typography>
              <Typography color="text.secondary" gutterBottom>
                {[ad.company, ad.location].filter(Boolean).join(' · ')}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {ad.extraction_status === 'failed' && <Chip size="small" color="error" label="Extraction failed" />}
                {ad.extraction_status === 'pending' && <Chip size="small" label="Processing…" />}
                {ad.work_mode && <Chip size="small" color="primary" label={workModeLabel[ad.work_mode]} />}
                {ad.contract_types.map((c) => (
                  <Chip key={c} size="small" variant="outlined" label={c} />
                ))}
                {ad.tech_requirements.map((t) => (
                  <Chip key={t} size="small" label={t} />
                ))}
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  )
}
