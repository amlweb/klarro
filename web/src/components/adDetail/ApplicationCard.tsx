import { Alert, Box, Divider } from '@mui/material'
import type { JobAd } from '../../lib/types'
import type { ApplicationStatusControl } from '../../hooks/useApplicationStatus'
import ApplicationStatusChip from '../ApplicationStatusChip'
import StatusTimeline from './StatusTimeline'
import { Fact, SideCard } from './SideCard'

interface Props {
  ad: JobAd
  /** From useApplicationStatus in the page, so the Offer card can share its busy state. */
  status: ApplicationStatusControl
}

/** "Application" card: where the application stands (status chip) and how it got there (timeline). */
export default function ApplicationCard({ ad, status }: Props) {
  return (
    <SideCard title="Application">
      <Box component="dl" sx={{ m: 0 }}>
        <Fact label="Status">
          <Box component="span" sx={{ display: 'inline-block', mt: 0.5 }}>
            <ApplicationStatusChip ad={ad} onSelect={status.setStatus} busy={status.busy} />
          </Box>
        </Fact>
      </Box>
      {status.error && (
        <Alert severity="error" onClose={status.clearError} sx={{ mt: 1.5 }}>
          {status.error}
        </Alert>
      )}
      <Divider sx={{ my: 2.5 }} />
      {/* Reloads whenever the status changes (status_changed_at is updated by the database). */}
      <StatusTimeline jobAdId={ad.id} refreshKey={ad.status_changed_at} />
    </SideCard>
  )
}
