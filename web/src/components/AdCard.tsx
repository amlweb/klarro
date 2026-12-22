import { useState, type ReactNode } from 'react'
import {
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Snackbar,
  Alert,
  Stack,
  Typography,
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import { Link as RouterLink, useLocation } from 'react-router'
import type { FromListState } from '../lib/listState'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import type { ApplicationStatus, JobAd } from '../lib/types'
import WorkModeChip from './WorkModeChip'
import ApplicationStatusChip from './ApplicationStatusChip'
import { useApplicationStatus } from '../hooks/useApplicationStatus'
import DeleteAdDialog from './DeleteAdDialog'
import ReanalyzeAdDialog from './ReanalyzeAdDialog'
import { adLabel, formatDate, formatSalary } from '../lib/format'

/** How many tech skills to show before "+N". */
const MAX_TECH = 6

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'text.secondary', minWidth: 0 }}>
      <Box sx={{ display: 'flex', fontSize: 18 }} aria-hidden>
        {icon}
      </Box>
      <Typography variant="body2" noWrap>
        {children}
      </Typography>
    </Stack>
  )
}

interface Props {
  ad: JobAd
  /** Called after the user deleted this ad from the card menu. */
  onDeleted: (ad: JobAd) => void
  /** Called with the updated ad and its previous status after the status changed (including Archive). */
  onStatusChange: (ad: JobAd, previous: ApplicationStatus) => void
  /** Called with the updated ad after "Analyse again". */
  onReanalyzed: (ad: JobAd) => void
}

export default function AdCard({ ad, onDeleted, onStatusChange, onReanalyzed }: Props) {
  const location = useLocation()
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [reanalyzeOpen, setReanalyzeOpen] = useState(false)
  const status = useApplicationStatus(ad, onStatusChange)
  const menuOpen = menuAnchor !== null
  const menuId = `ad-menu-${ad.id}`
  // The company is the heading (it matters most when comparing offers); the job title is the subtitle.
  const heading = ad.company ?? ad.title ?? ad.source_url ?? 'Untitled ad'
  const subtitle = ad.company ? ad.title : null
  const label = adLabel(ad)

  const salary = formatSalary(ad)
  const failed = ad.extraction_status === 'failed'
  const pending = ad.extraction_status === 'pending'
  const extraTech = ad.tech_requirements.length - MAX_TECH
  const hasMode = ad.work_mode != null && ad.work_mode !== 'unknown'

  return (
    <Card sx={failed ? { borderColor: 'error.light', bgcolor: '#FEF2F2' } : undefined}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        {/* Top row: who (company) and where the application stands (status), always in the same place. */}
        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" component="h2" sx={{ wordBreak: 'break-word' }}>
              {heading}
            </Typography>
            {subtitle && (
              <Typography color="text.secondary" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ flexShrink: 0, pt: 0.25 }}>
            <ApplicationStatusChip ad={ad} onSelect={status.setStatus} busy={status.busy} />
          </Box>
          <IconButton
            size="small"
            aria-label={`Actions for ${label}`}
            aria-haspopup="menu"
            aria-controls={menuOpen ? menuId : undefined}
            aria-expanded={menuOpen || undefined}
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            sx={{ mt: -0.5, mr: -1 }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Stack>

        <Menu
          id={menuId}
          anchorEl={menuAnchor}
          open={menuOpen}
          onClose={() => setMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem
            component={RouterLink}
            to={`/ads/${ad.id}`}
            // Remember the list (tab, search, filter), so "Back to my ads" returns to it.
            state={{ listUrl: location.pathname + location.search } satisfies FromListState}
          >
            <ListItemIcon>
              <ArticleOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Details</ListItemText>
          </MenuItem>
          {ad.application_status !== 'archived' && (
            <MenuItem
              disabled={status.busy}
              onClick={() => {
                setMenuAnchor(null)
                status.setStatus('archived')
              }}
            >
              <ListItemIcon>
                <ArchiveOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Archive</ListItemText>
            </MenuItem>
          )}
          {/* Needs the saved text or the link; an ad always has one of them. */}
          {(ad.raw_text || ad.source_url) && (
            <MenuItem
              onClick={() => {
                setMenuAnchor(null)
                setReanalyzeOpen(true)
              }}
            >
              <ListItemIcon>
                <AutorenewOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Analyse again</ListItemText>
            </MenuItem>
          )}
          <MenuItem
            onClick={() => {
              setMenuAnchor(null)
              setConfirmOpen(true)
            }}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteOutlineIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        </Menu>

        {failed && (
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'error.main', mt: 1 }}>
            <ErrorOutlineIcon fontSize="small" aria-hidden />
            <Typography variant="body2">We could not read this ad. Try pasting its text instead.</Typography>
          </Stack>
        )}
        {/* Extraction status, separate from the application status chip. */}
        {pending && (
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'text.secondary', mt: 1 }}>
            <HourglassEmptyIcon fontSize="small" aria-hidden />
            <Typography variant="body2">Still reading this ad… Refresh the page in a moment.</Typography>
          </Stack>
        )}

        {/* Where and how much: location, work mode and salary together. */}
        {(ad.location || hasMode || salary) && (
          <Stack
            direction="row"
            spacing={{ xs: 1.5, sm: 2.5 }}
            useFlexGap
            sx={{ mt: 1.5, alignItems: 'center', flexWrap: 'wrap' }}
          >
            {ad.location && <Fact icon={<PlaceOutlinedIcon fontSize="inherit" />}>{ad.location}</Fact>}
            <WorkModeChip mode={ad.work_mode} />
            {salary && (
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'text.primary' }}>
                <PaymentsOutlinedIcon sx={{ fontSize: 18, color: 'success.main' }} aria-hidden />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {salary}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}

        {(ad.contract_types.length > 0 || ad.tech_requirements.length > 0) && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2 }}>
            {ad.contract_types.map((c) => (
              <Chip key={c} size="small" variant="outlined" label={c} />
            ))}
            {ad.tech_requirements.slice(0, MAX_TECH).map((t) => (
              <Chip key={t} size="small" label={t} sx={{ bgcolor: 'primary.light', color: 'primary.dark' }} />
            ))}
            {extraTech > 0 && (
              <Chip
                size="small"
                variant="outlined"
                label={`+${extraTech}`}
                title={ad.tech_requirements.slice(MAX_TECH).join(', ')}
                aria-label={`${extraTech} more: ${ad.tech_requirements.slice(MAX_TECH).join(', ')}`}
              />
            )}
          </Stack>
        )}

        {/* Footer: dates are metadata, so they go last. "Status since" shows how long you have waited. */}
        <Typography
          variant="caption"
          color="text.secondary"
          component="p"
          sx={{ mt: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' }}
        >
          Added {formatDate(ad.created_at)}
          {formatDate(ad.status_changed_at) !== formatDate(ad.created_at) &&
            ` · Status since ${formatDate(ad.status_changed_at)}`}
        </Typography>
      </CardContent>

      <DeleteAdDialog
        ad={ad}
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onDeleted={() => {
          setConfirmOpen(false)
          onDeleted(ad)
        }}
      />
      <ReanalyzeAdDialog
        ad={ad}
        open={reanalyzeOpen}
        onClose={() => setReanalyzeOpen(false)}
        onDone={(updated) => {
          setReanalyzeOpen(false)
          onReanalyzed(updated)
        }}
      />
      <Snackbar open={status.error !== null} autoHideDuration={6000} onClose={status.clearError}>
        <Alert severity="error" onClose={status.clearError}>
          {status.error}
        </Alert>
      </Snackbar>
    </Card>
  )
}
