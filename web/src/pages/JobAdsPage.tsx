import { Alert, Button, Stack, Tab, Tabs, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { Link as RouterLink } from 'react-router'
import { adLabel } from '../lib/format'
import { applicationStatusStyle } from '../lib/applicationStatus'
import type { ApplicationStatus, JobAd } from '../lib/types'
import { useJobAds } from '../hooks/useJobAds'
import { useAdListFilters, type ListView } from '../hooks/useAdListFilters'
import { useListNotice } from '../hooks/useListNotice'
import AdCard from '../components/adList/AdCard'
import AdFiltersBar from '../components/adList/AdFiltersBar'
import { AdListSkeleton, EmptyTab, NoAdsYet, NoMatches } from '../components/adList/AdListStates'

export default function JobAdsPage() {
  const { ads, loading, error, replaceAd, removeAd } = useJobAds()
  const list = useAdListFilters(ads)
  const { notice, headingRef, showNotice, clearNotice } = useListNotice()
  const ready = !loading && !error

  // The status changed in a card. If its card disappears (other tab, or hidden by the status filter),
  // say so and move focus, because the focused control in it is gone too.
  const handleStatusChange = (updated: JobAd, previous: ApplicationStatus) => {
    replaceAd(updated)
    const name = adLabel(updated)
    const isArchived = updated.application_status === 'archived'
    if ((previous === 'archived') !== isArchived) {
      showNotice(isArchived ? `Archived: ${name}` : `Moved back to active: ${name}`, { moveFocus: true })
    } else if (!list.matches(updated)) {
      const label = applicationStatusStyle[updated.application_status].label
      showNotice(`Status changed to ${label}: ${name}. It is hidden by the status filter.`, { moveFocus: true })
    }
  }

  // "Analyse again" finished. The new company, title or skills may no longer match the search.
  const handleReanalyzed = (updated: JobAd) => {
    replaceAd(updated)
    const name = adLabel(updated)
    if (list.matches(updated)) showNotice(`Analysed again: ${name}`)
    else showNotice(`Analysed again: ${name}. It no longer matches your search.`, { moveFocus: true })
  }

  // Deleted from a card menu: remove it at once, no reload needed. Its card is gone, so move focus.
  const handleDeleted = (deleted: JobAd) => {
    removeAd(deleted)
    showNotice(`Deleted: ${adLabel(deleted)}`, { moveFocus: true })
  }

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', mb: 4 }}
      >
        <Typography variant="h4" component="h1" ref={headingRef} tabIndex={-1} sx={{ outline: 'none' }}>
          My job applications
        </Typography>
        <Button component={RouterLink} to="/ads/new" variant="contained" size="large" startIcon={<AddIcon />}>
          Add ad
        </Button>
      </Stack>

      {notice && (
        <Alert severity="success" onClose={clearNotice} sx={{ mb: 3 }}>
          {notice}
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {loading && <AdListSkeleton />}
      {ready && ads.length === 0 && <NoAdsYet />}

      {ready && ads.length > 0 && (
        <Tabs
          value={list.view}
          onChange={(_, v: ListView) => list.changeView(v)}
          aria-label="Which ads to show"
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value="active" label={`Active (${list.activeCount})`} />
          <Tab value="archived" label={`Archived (${list.archivedCount})`} />
        </Tabs>
      )}
      {ready && ads.length > 0 && list.tabAds.length === 0 && <EmptyTab view={list.view} />}

      {ready && list.tabAds.length > 0 && (
        <>
          <AdFiltersBar
            query={list.query}
            onQueryChange={list.changeQuery}
            statuses={list.statuses}
            onStatusesChange={list.changeStatuses}
            statusOptions={list.statusOptions}
            onClear={list.clearFilters}
            canClear={list.filtering || list.query !== ''}
          />
          {/* Announced by screen readers after every change, so the user hears how many ads match. */}
          <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 2 }}>
            {list.filtering ? `Showing ${list.visibleAds.length} of ${list.tabAds.length}` : ''}
          </Typography>
          {list.visibleAds.length === 0 && <NoMatches onClear={list.clearFilters} />}
        </>
      )}

      <Stack spacing={2}>
        {list.visibleAds.map((ad) => (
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
