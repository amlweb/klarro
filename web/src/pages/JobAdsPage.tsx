import { useEffect, useRef, useState } from 'react'
import { Alert, Box, Button, Skeleton, Stack, Tab, Tabs, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined'
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router'
import { listJobAds } from '../lib/jobs'
import { adLabel } from '../lib/format'
import type { ApplicationStatus, JobAd } from '../lib/types'
import type { AddedAdState } from './AddAdPage'
import type { DeletedAdState } from './AdDetailPage'
import AdCard from '../components/AdCard'

export default function JobAdsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [ads, setAds] = useState<JobAd[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Set by AddAdPage after a successful extraction, or by AdDetailPage after a delete.
  const [notice, setNotice] = useState(() => {
    const state = location.state as (AddedAdState & DeletedAdState) | null
    if (state?.added) {
      return `Added: ${adLabel(state.added)}`
    }
    if (state?.deleted) return `Deleted: ${state.deleted.label}`
    return null
  })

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

  const headingRef = useRef<HTMLHeadingElement>(null)

  // Which tab is open. Kept in the URL (?view=archived), so a refresh or Back keeps it.
  const [searchParams, setSearchParams] = useSearchParams()
  const view = searchParams.get('view') === 'archived' ? 'archived' : 'active'
  const archivedCount = ads.filter((a) => a.application_status === 'archived').length
  const activeCount = ads.length - archivedCount
  const visibleAds = ads.filter((a) => (a.application_status === 'archived') === (view === 'archived'))

  // The status changed in a card. If the ad moved to the other tab, say so and move focus,
  // because its card (and the focused control in it) is no longer on this tab.
  const handleStatusChange = (updated: JobAd, previous: ApplicationStatus) => {
    setAds((current) => current.map((a) => (a.id === updated.id ? updated : a)))
    const wasArchived = previous === 'archived'
    const isArchived = updated.application_status === 'archived'
    if (wasArchived !== isArchived) {
      const name = adLabel(updated)
      setNotice(isArchived ? `Archived: ${name}` : `Moved back to active: ${name}`)
      requestAnimationFrame(() => headingRef.current?.focus())
    }
  }

  // Deleted from a card menu: remove it from the list at once, no reload needed.
  const handleDeleted = (deleted: JobAd) => {
    setAds((current) => current.filter((a) => a.id !== deleted.id))
    setNotice(`Deleted: ${adLabel(deleted)}`)
    // The card (and the ⋮ button focus would return to) is gone, so move keyboard focus to the heading.
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  useEffect(() => {
    // Clear the history state, so a page refresh does not show the message again.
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
          <Typography variant="h4" component="h1" ref={headingRef} tabIndex={-1} sx={{ outline: 'none' }}>
            My job applications
          </Typography>
        </Box>
        <Button component={RouterLink} to="/ads/new" variant="contained" size="large" startIcon={<AddIcon />}>
          Add ad
        </Button>
      </Stack>

      {notice && (
        <Alert severity="success" onClose={() => setNotice(null)} sx={{ mb: 3 }}>
          {notice}
        </Alert>
      )}

      {error && <Alert severity="error">{error}</Alert>}

      {!loading && !error && ads.length > 0 && (
        <Tabs
          value={view}
          onChange={(_, v: 'active' | 'archived') => setSearchParams(v === 'archived' ? { view: v } : {})}
          aria-label="Which ads to show"
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="active" label={`Active (${activeCount})`} />
          <Tab value="archived" label={`Archived (${archivedCount})`} />
        </Tabs>
      )}

      {!loading && !error && ads.length > 0 && visibleAds.length === 0 && (
        <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
          {view === 'archived'
            ? 'No archived ads. Archive an ad from its ⋮ menu to hide it from the active list.'
            : 'No active applications. Add a new ad, or move one back from the archive.'}
        </Typography>
      )}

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
        {visibleAds.map((ad) => (
          <AdCard key={ad.id} ad={ad} onDeleted={handleDeleted} onStatusChange={handleStatusChange} />
        ))}
      </Stack>
    </>
  )
}
