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
import AdFiltersBar from '../components/AdFiltersBar'
import {
  EMPTY_FILTERS,
  filterAds,
  filtersFromParams,
  filtersToParams,
  hasActiveFilters,
  type AdFilters,
} from '../lib/filterAds'
import { APPLICATION_STATUSES, applicationStatusStyle } from '../lib/applicationStatus'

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
  const tabAds = ads.filter((a) => (a.application_status === 'archived') === (view === 'archived'))

  // Search and filters. They live in the URL, so they survive going to Details and back.
  // The search text also has its own state, so typing stays smooth; the URL is updated on every key.
  const urlFilters = filtersFromParams(searchParams)
  const [query, setQuery] = useState(urlFilters.query)
  // If the URL changes from outside (the logo link, Back/Forward), follow it.
  // This is React's "adjust state while rendering" pattern, so no effect is needed.
  const [lastUrlQuery, setLastUrlQuery] = useState(urlFilters.query)
  if (urlFilters.query !== lastUrlQuery) {
    setLastUrlQuery(urlFilters.query)
    setQuery(urlFilters.query)
  }
  // The status filter applies on the Active tab only, and only to statuses offered there
  // (a URL like ?status=archived would otherwise hide everything with no way to untick it).
  const statusOptions: ApplicationStatus[] = view === 'archived' ? [] : APPLICATION_STATUSES.filter((s) => s !== 'archived')
  const filters: AdFilters = {
    ...urlFilters,
    query,
    statuses: urlFilters.statuses.filter((s) => statusOptions.includes(s)),
  }
  const visibleAds = filterAds(tabAds, filters)
  const filtering = hasActiveFilters(filters)

  const writeFilters = (next: AdFilters) => setSearchParams(filtersToParams(searchParams, next), { replace: true })
  const handleQueryChange = (value: string) => {
    setQuery(value)
    setLastUrlQuery(value)
    writeFilters({ ...filters, query: value })
  }
  const clearFilters = () => {
    setQuery('')
    setLastUrlQuery('')
    writeFilters(EMPTY_FILTERS)
  }
  const changeTab = (next: 'active' | 'archived') => {
    const params = new URLSearchParams(searchParams)
    if (next === 'archived') params.set('view', 'archived')
    else params.delete('view')
    // Status filters belong to the Active tab; drop them when switching.
    params.delete('status')
    setSearchParams(params)
  }

  // "Analyse again" finished. The new company, title or skills may no longer match the search:
  // then the card disappears, so say so and move focus, as for a status change.
  const handleReanalyzed = (updated: JobAd) => {
    setAds((current) => current.map((a) => (a.id === updated.id ? updated : a)))
    const name = adLabel(updated)
    if (filterAds([updated], filters).length === 0) {
      setNotice(`Analysed again: ${name}. It no longer matches your search.`)
      requestAnimationFrame(() => headingRef.current?.focus())
    } else {
      setNotice(`Analysed again: ${name}`)
    }
  }

  // The status changed in a card. If the ad moved to the other tab, say so and move focus,
  // because its card (and the focused control in it) is no longer on this tab.
  const handleStatusChange = (updated: JobAd, previous: ApplicationStatus) => {
    setAds((current) => current.map((a) => (a.id === updated.id ? updated : a)))
    const wasArchived = previous === 'archived'
    const isArchived = updated.application_status === 'archived'
    const name = adLabel(updated)
    if (wasArchived !== isArchived) {
      setNotice(isArchived ? `Archived: ${name}` : `Moved back to active: ${name}`)
      requestAnimationFrame(() => headingRef.current?.focus())
    } else if (filterAds([updated], filters).length === 0) {
      // Same tab, but the new status no longer matches the status filter: the card disappears.
      const label = applicationStatusStyle[updated.application_status].label
      setNotice(`Status changed to ${label}: ${name}. It is hidden by the status filter.`)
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
    // Keep the query string: it holds the tab and the filters.
    if (location.state) navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null })
  }, [location.state, location.pathname, location.search, navigate])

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
          onChange={(_, v: 'active' | 'archived') => changeTab(v)}
          aria-label="Which ads to show"
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="active" label={`Active (${activeCount})`} />
          <Tab value="archived" label={`Archived (${archivedCount})`} />
        </Tabs>
      )}

      {!loading && !error && tabAds.length > 0 && (
        <AdFiltersBar
          query={query}
          onQueryChange={handleQueryChange}
          statuses={filters.statuses}
          onStatusesChange={(statuses) => writeFilters({ ...filters, statuses })}
          statusOptions={statusOptions}
          onClear={clearFilters}
          canClear={filtering || query !== ''}
        />
      )}

      {/* Announced by screen readers after every change, so the user hears how many ads match. */}
      {!loading && !error && tabAds.length > 0 && (
        <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 2 }}>
          {filtering ? `Showing ${visibleAds.length} of ${tabAds.length}` : ''}
        </Typography>
      )}

      {!loading && !error && tabAds.length > 0 && visibleAds.length === 0 && (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">No ads match your search and filters.</Typography>
          <Button onClick={clearFilters} sx={{ mt: 1 }}>
            Clear filters
          </Button>
        </Box>
      )}

      {!loading && !error && ads.length > 0 && tabAds.length === 0 && (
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
          <AdCard
            key={ad.id}
            ad={ad}
            onDeleted={handleDeleted}
            onStatusChange={handleStatusChange}
            onReanalyzed={handleReanalyzed}
          />
        ))}
      </Stack>
    </>
  )
}
