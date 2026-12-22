import { useEffect, useState, type ReactNode } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router'
import { listUrlFrom } from '../lib/listState'
import { getJobAd } from '../lib/jobs'
import { adLabel, formatDate, formatSalary } from '../lib/format'
import type { JobAd } from '../lib/types'
import WorkModeChip from '../components/WorkModeChip'
import { isHttpUrl } from '../lib/url'
import DeleteAdButton from '../components/DeleteAdButton'
import ApplicationStatusChip from '../components/ApplicationStatusChip'
import { useApplicationStatus } from '../hooks/useApplicationStatus'

/** State passed to /ads after a delete, to show a "Deleted" message there. */
export interface DeletedAdState {
  deleted?: { label: string }
}

const workModeText: Record<string, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  unknown: 'Not mentioned',
}

function BackButton() {
  // Back to the same list the user came from (tab, search and filter), or plain /ads.
  const location = useLocation()
  return (
    <Button
      component={RouterLink}
      to={listUrlFrom(location.state)}
      color="inherit"
      startIcon={<ArrowBackIcon />}
      sx={{ mb: 2, ml: -1, color: 'text.secondary' }}
    >
      Back to my ads
    </Button>
  )
}

/** A titled list of chips, or a short note when the list is empty. */
function ChipSection({ title, items, tinted = false }: { title: string; items: string[]; tinted?: boolean }) {
  return (
    <Box component="section">
      <Typography variant="subtitle1" component="h2" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {items.length > 0 ? (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {items.map((item) => (
            <Chip
              key={item}
              label={item}
              variant={tinted ? 'filled' : 'outlined'}
              sx={tinted ? { bgcolor: 'primary.light', color: 'primary.dark' } : undefined}
            />
          ))}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Not mentioned in the ad.
        </Typography>
      )}
    </Box>
  )
}

/** One row in the "Key facts" card. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" component="dt">
        {label}
      </Typography>
      <Typography variant="body2" component="dd" sx={{ m: 0, fontWeight: 500 }}>
        {children ?? '—'}
      </Typography>
    </Box>
  )
}

function AdDetail({ ad, onChange }: { ad: JobAd; onChange: (ad: JobAd) => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const status = useApplicationStatus(ad, onChange)
  const salary = formatSalary(ad)

  const handleDeleted = () => {
    const state: DeletedAdState = { deleted: { label: adLabel(ad) } }
    navigate(listUrlFrom(location.state), { replace: true, state })
  }
  const failed = ad.extraction_status === 'failed'
  const pending = ad.extraction_status === 'pending'

  return (
    <>
      <BackButton />

      <Box component="header" sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ wordBreak: 'break-word' }}>
          {ad.company ?? ad.title ?? 'Untitled ad'}
        </Typography>
        {/* Company first; the job title (if the company is the heading) and the location below. */}
        {((ad.company && ad.title) || ad.location) && (
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: '1.05rem' }}>
            {[ad.company ? ad.title : null, ad.location].filter(Boolean).join(' · ')}
          </Typography>
        )}
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2 }}>
          <WorkModeChip mode={ad.work_mode} />
          {ad.seniority && <Chip size="small" variant="outlined" label={ad.seniority} />}
          {ad.contract_types.map((c) => (
            <Chip key={c} size="small" variant="outlined" label={c} />
          ))}
        </Stack>
      </Box>

      {failed && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button component={RouterLink} to="/ads/new" color="inherit" size="small">
              Add as text
            </Button>
          }
        >
          We could not read this ad. The page may need a login or JavaScript. Copy the ad text and add it again.
        </Alert>
      )}
      {pending && (
        <Alert severity="info" sx={{ mb: 3 }}>
          This ad is still being processed. Refresh the page in a moment.
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }} sx={{ order: { xs: 2, md: 1 } }}>
          <Stack spacing={4}>
            <ChipSection title="Required skills" items={ad.tech_requirements} tinted />
            <ChipSection title="Nice to have" items={ad.nice_to_have} />
            <ChipSection title="Benefits" items={ad.benefits} />

            {ad.raw_text && (
              <Accordion variant="outlined" disableGutters sx={{ borderRadius: 3, '&::before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1" component="h2">
                    Original ad text
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 480, overflowY: 'auto' }}
                  >
                    {ad.raw_text}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 1, md: 2 } }}>
          <Card sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              <Typography variant="subtitle1" component="h2" sx={{ mb: 2 }}>
                Key facts
              </Typography>
              <Stack component="dl" spacing={2} sx={{ m: 0 }}>
                <Fact label="Application status">
                  <Box component="span" sx={{ display: 'inline-block', mt: 0.5 }}>
                    <ApplicationStatusChip ad={ad} onSelect={status.setStatus} busy={status.busy} />
                  </Box>
                  {status.error && (
                    <Alert severity="error" onClose={status.clearError} sx={{ mt: 1 }}>
                      {status.error}
                    </Alert>
                  )}
                </Fact>
                <Fact label="Status since">{formatDate(ad.status_changed_at)}</Fact>
                <Fact label="Salary">{salary}</Fact>
                <Fact label="Work mode">{ad.work_mode ? workModeText[ad.work_mode] : null}</Fact>
                <Fact label="Contract">{ad.contract_types.length ? ad.contract_types.join(', ') : null}</Fact>
                <Fact label="Seniority">{ad.seniority}</Fact>
                <Fact label="Location">{ad.location}</Fact>
                <Fact label="Added">{formatDate(ad.created_at)}</Fact>
              </Stack>
              {/* Check the scheme: a row could hold e.g. a javascript: link, which must never go into href. */}
              {ad.source_url && isHttpUrl(ad.source_url) && (
                <>
                  <Divider sx={{ my: 2.5 }} />
                  <Button
                    href={ad.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    fullWidth
                    endIcon={<OpenInNewIcon />}
                  >
                    Open original ad
                  </Button>
                </>
              )}
              <Divider sx={{ my: 2.5 }} />
              <DeleteAdButton ad={ad} onDeleted={handleDeleted} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}

/** The answer for one id. While `result.id` is not the current id, the page is loading. */
interface Result {
  id: string
  ad: JobAd | null
  error: string | null
}

export default function AdDetailPage() {
  const { id = '' } = useParams()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    // Ignore the answer if the user leaves the page (or opens another ad) before it arrives.
    let active = true
    getJobAd(id)
      .then((ad) => active && setResult({ id, ad, error: null }))
      .catch((err: Error) => active && setResult({ id, ad: null, error: err.message }))
    return () => {
      active = false
    }
  }, [id])

  const loading = result?.id !== id
  const ad = loading ? null : result.ad
  const error = loading ? null : result.error

  if (loading) {
    return (
      <Box aria-busy="true">
        <Skeleton width={140} height={36} sx={{ mb: 2 }} />
        <Skeleton width="70%" height={48} />
        <Skeleton width="40%" height={28} sx={{ mb: 4 }} />
        <Skeleton variant="rounded" height={240} sx={{ borderRadius: 3 }} />
      </Box>
    )
  }

  if (error) {
    return (
      <>
        <BackButton />
        <Alert severity="error">{error}</Alert>
      </>
    )
  }

  if (!ad) {
    return (
      <>
        <BackButton />
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <SearchOffOutlinedIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} aria-hidden />
          <Typography variant="h6" component="h1">
            Ad not found
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            It may have been deleted, or the link is wrong.
          </Typography>
        </Box>
      </>
    )
  }

  return <AdDetail ad={ad} onChange={(updated) => setResult({ id, ad: updated, error: null })} />
}
