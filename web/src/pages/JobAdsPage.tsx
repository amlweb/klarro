import { useEffect, useState } from 'react'
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import { listJobAds } from '../lib/jobs'
import type { JobAd } from '../lib/types'
import type { AddedAdState } from './AddAdPage'
import AdCard from '../components/AdCard'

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
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', mb: 4 }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            My job applications
          </Typography>
          {/* No count when loading failed: "0 ads" would wrongly suggest the ads are gone. */}
          {!error && (
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {loading ? 'Loading your ads…' : `${ads.length} ${ads.length === 1 ? 'ad' : 'ads'} saved`}
            </Typography>
          )}
        </Box>
        <Button component={RouterLink} to="/ads/new" variant="contained" size="large" startIcon={<AddIcon />}>
          Add ad
        </Button>
      </Stack>

      {added && (
        <Alert severity="success" onClose={() => setAdded(null)} sx={{ mb: 3 }}>
          Added: {added.title ?? 'Untitled ad'}
          {added.company ? ` at ${added.company}` : ''}
        </Alert>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      {loading && (
        <Stack spacing={2} aria-hidden>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={132} sx={{ borderRadius: 3 }} />
          ))}
        </Stack>
      )}

      {!loading && !error && ads.length === 0 && (
        <Box
          sx={{
            py: 8,
            px: 3,
            textAlign: 'center',
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 3,
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 56,
              height: 56,
              mx: 'auto',
              mb: 2,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.light',
              color: 'primary.main',
            }}
          >
            <PostAddOutlinedIcon />
          </Box>
          <Typography variant="h6" component="h2">
            No job ads yet
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3, maxWidth: 420, mx: 'auto' }}>
            Paste a link or the text of a job ad, and Klarro will pull out the key facts for you.
          </Typography>
          <Button component={RouterLink} to="/ads/new" variant="contained" startIcon={<AddIcon />}>
            Add your first ad
          </Button>
        </Box>
      )}

      <Stack spacing={2}>
        {ads.map((ad) => (
          <AdCard key={ad.id} ad={ad} />
        ))}
      </Stack>
    </>
  )
}
