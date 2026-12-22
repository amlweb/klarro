import { Grid, Stack } from '@mui/material'
import { useLocation, useNavigate, useParams } from 'react-router'
import { listUrlFrom, type DeletedAdState } from '../lib/listState'
import { adLabel } from '../lib/format'
import type { JobAd } from '../lib/types'
import { useJobAd } from '../hooks/useJobAd'
import { useApplicationStatus } from '../hooks/useApplicationStatus'
import BackButton from '../components/adDetail/BackButton'
import AdDetailHeader from '../components/adDetail/AdDetailHeader'
import AdSections from '../components/adDetail/AdSections'
import ApplicationCard from '../components/adDetail/ApplicationCard'
import OfferCard from '../components/adDetail/OfferCard'
import { AdDetailError, AdDetailSkeleton, AdNotFound } from '../components/adDetail/AdDetailStates'

function AdDetail({ ad, onChange }: { ad: JobAd; onChange: (ad: JobAd) => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  // One status hook for the page: the Offer card waits while a status change saves.
  const status = useApplicationStatus(ad, onChange)

  // Back to the list the user came from, with a "Deleted" message there.
  const handleDeleted = () => {
    const state: DeletedAdState = { deleted: { label: adLabel(ad) } }
    navigate(listUrlFrom(location.state), { replace: true, state })
  }

  return (
    <>
      <BackButton />
      <AdDetailHeader ad={ad} />

      <Grid container spacing={3}>
        {/* On small screens the cards come first: status and salary matter most. */}
        <Grid size={{ xs: 12, md: 8 }} sx={{ order: { xs: 2, md: 1 } }}>
          <AdSections ad={ad} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 1, md: 2 } }}>
          <Stack spacing={3}>
            <ApplicationCard ad={ad} status={status} />
            <OfferCard ad={ad} busy={status.busy} onChange={onChange} onDeleted={handleDeleted} />
          </Stack>
        </Grid>
      </Grid>
    </>
  )
}

export default function AdDetailPage() {
  const { id = '' } = useParams()
  const { loading, ad, error, setAd } = useJobAd(id)

  if (loading) return <AdDetailSkeleton />
  if (error) return <AdDetailError message={error} />
  if (!ad) return <AdNotFound />
  return <AdDetail ad={ad} onChange={setAd} />
}
