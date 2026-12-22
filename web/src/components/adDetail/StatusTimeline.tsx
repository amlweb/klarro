import { useEffect, useState } from 'react'
import { Alert, Box, Skeleton, Stack, Typography } from '@mui/material'
import { listApplicationEvents } from '../../lib/jobs'
import { applicationStatusStyle } from '../../lib/applicationStatus'
import { applicationStatusIcon } from '../../lib/applicationStatusIcons'
import { formatDateTime, formatDuration } from '../../lib/format'
import type { ApplicationEvent } from '../../lib/types'

interface Props {
  jobAdId: string
  /** Changes whenever the status changes (the ad's status_changed_at), so the timeline reloads. */
  refreshKey: string
}

/** The answer for one key. While `result.key` is not the current key, the timeline is loading. */
interface Result {
  key: string
  events: ApplicationEvent[]
  error: string | null
}

/** The history of status changes for one ad, newest first. Placed inside the "Application" card. */
export default function StatusTimeline({ jobAdId, refreshKey }: Props) {
  const key = `${jobAdId}|${refreshKey}`
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let active = true
    listApplicationEvents(jobAdId)
      .then((events) => active && setResult({ key, events, error: null }))
      .catch((err: Error) => active && setResult({ key, events: [], error: err.message }))
    return () => {
      active = false
    }
  }, [jobAdId, key])

  // Keep showing the old list while a refresh loads, so the card does not jump.
  const loading = result?.key !== key
  const events = result?.events ?? []

  return (
    <Box component="section" aria-labelledby="timeline-title">
      <Typography id="timeline-title" variant="subtitle2" component="h3" color="text.secondary" sx={{ mb: 1.5 }}>
        Timeline
      </Typography>

      {result?.error && <Alert severity="error">{result.error}</Alert>}

      {loading && events.length === 0 && (
        <Stack spacing={1.5} aria-hidden>
          <Skeleton height={36} />
          <Skeleton height={36} />
        </Stack>
      )}

      {!loading && !result?.error && events.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No status changes yet.
        </Typography>
      )}

      {events.length > 0 && (
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {events.map((event, i) => {
            const to = applicationStatusStyle[event.to_status]
            const older = events[i + 1]
            const isLast = i === events.length - 1
            return (
              <Box component="li" key={event.id} sx={{ display: 'flex', gap: 1.5 }}>
                {/* Dot with the status icon, and a line down to the older event. */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }} aria-hidden>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: to.bg,
                      color: to.fg,
                      flexShrink: 0,
                      '& svg': { fontSize: 16 },
                    }}
                  >
                    {applicationStatusIcon[event.to_status]}
                  </Box>
                  {!isLast && <Box sx={{ width: 2, flexGrow: 1, minHeight: 16, bgcolor: 'divider', my: 0.5 }} />}
                </Box>

                <Box sx={{ pb: isLast ? 0 : 2, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: '28px' }}>
                    {event.from_status === null ? `Added as ${to.label}` : to.label}
                  </Typography>
                  {event.from_status !== null && (
                    <Typography variant="caption" color="text.secondary" component="p">
                      from {applicationStatusStyle[event.from_status].label}
                      {older && ` · after ${formatDuration(older.created_at, event.created_at)}`}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" component="p">
                    <time dateTime={event.created_at}>{formatDateTime(event.created_at)}</time>
                  </Typography>
                </Box>
              </Box>
            )
          })}
        </Box>
      )}
    </Box>
  )
}
