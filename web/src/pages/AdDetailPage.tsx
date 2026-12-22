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
  IconButton,
  Skeleton,
  Snackbar,
  Tooltip,
  Stack,
  Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router'
import { listUrlFrom } from '../lib/listState'
import { getJobAd } from '../lib/jobs'
import { adLabel, formatSalary } from '../lib/format'
import type { JobAd } from '../lib/types'
import { isHttpUrl } from '../lib/url'
import DeleteAdButton from '../components/DeleteAdButton'
import ReanalyzeAdButton from '../components/ReanalyzeAdButton'
import StatusTimeline from '../components/StatusTimeline'
import EditOfferDialog from '../components/EditOfferDialog'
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

/** A titled block of text written by Claude from the ad, or a short note when there is none. */
function TextSection({ title, text }: { title: string; text: string | null }) {
  return (
    <Box component="section">
      <Typography variant="subtitle1" component="h2" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {text ? (
        <Typography sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word', lineHeight: 1.65 }}>{text}</Typography>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Not described in the ad.
        </Typography>
      )}
    </Box>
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

/** One row in a facts card. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" component="dt">
        {label}
      </Typography>
      <Typography variant="body2" component="dd" sx={{ m: 0, fontWeight: 500, wordBreak: 'break-word' }}>
        {children ?? '—'}
      </Typography>
    </Box>
  )
}

/** A card on the right column, with a heading and an optional button next to it (e.g. Edit). */
function SideCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card component="section" aria-label={title}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', minHeight: 40, mb: 1.5, mt: -1 }}
        >
          <Typography variant="subtitle1" component="h2">
            {title}
          </Typography>
          {action}
        </Stack>
        {children}
      </CardContent>
    </Card>
  )
}

function AdDetail({ ad, onChange }: { ad: JobAd; onChange: (ad: JobAd) => void }) {
  const navigate = useNavigate()
  const location = useLocation()
  const status = useApplicationStatus(ad, onChange)
  const salary = formatSalary(ad)
  const [editing, setEditing] = useState(false)
  const [reanalyzed, setReanalyzed] = useState(false)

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
        {/* Company first, the job title below. Location, work mode and contract are in the "Offer" card. */}
        {ad.company && ad.title && (
          <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: '1.05rem' }}>
            {ad.title}
          </Typography>
        )}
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
            <TextSection title="About the role" text={ad.job_description} />
            <TextSection title="About the company" text={ad.company_description} />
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
          <Stack spacing={3}>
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

            <SideCard
              title="Offer"
              action={
                <Tooltip title="Edit offer">
                  {/* The span keeps the tooltip working while the button is disabled. */}
                  <span>
                    <IconButton
                      onClick={() => setEditing(true)}
                      // Not while a status change saves: two answers could arrive in the wrong order.
                      disabled={status.busy}
                      aria-label="Edit offer: salary, work mode, contract and location"
                      sx={{ mr: -1 }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              }
            >
              <Stack component="dl" spacing={2} sx={{ m: 0 }}>
                <Fact label="Salary">{salary}</Fact>
                <Fact label="Work mode">{ad.work_mode ? workModeText[ad.work_mode] : null}</Fact>
                <Fact label="Contract">{ad.contract_types.length ? ad.contract_types.join(', ') : null}</Fact>
                <Fact label="Location">{ad.location}</Fact>
              </Stack>
              {/* Check the scheme: a row could hold e.g. a javascript: link, which must never go into href. */}
              <Divider sx={{ my: 2.5 }} />
              <Stack spacing={1}>
                {ad.source_url && isHttpUrl(ad.source_url) && (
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
                )}
                {/* Needs the saved text or the link; an ad always has one of them. */}
                {(ad.raw_text || ad.source_url) && (
                  <ReanalyzeAdButton
                    ad={ad}
                    // Not while a status change saves: two answers could arrive in the wrong order.
                    disabled={status.busy}
                    onDone={(updated) => {
                      onChange(updated)
                      setReanalyzed(true)
                    }}
                  />
                )}
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <DeleteAdButton ad={ad} onDeleted={handleDeleted} />
            </SideCard>
          </Stack>
        </Grid>
      </Grid>

      <Snackbar
        open={reanalyzed}
        autoHideDuration={6000}
        onClose={() => setReanalyzed(false)}
        message="Analysed again. The details are up to date."
      />

      {editing && (
        <EditOfferDialog
          ad={ad}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setEditing(false)
            onChange(updated)
          }}
        />
      )}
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
