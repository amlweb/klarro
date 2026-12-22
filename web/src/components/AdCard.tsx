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
  Stack,
  Typography,
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import { Link as RouterLink } from 'react-router'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined'
import type { JobAd } from '../lib/types'
import WorkModeChip from './WorkModeChip'
import DeleteAdDialog from './DeleteAdDialog'
import { formatDate, formatSalary } from '../lib/format'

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
}

export default function AdCard({ ad, onDeleted }: Props) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const menuOpen = menuAnchor !== null
  const menuId = `ad-menu-${ad.id}`
  const title = ad.title ?? ad.source_url ?? 'Untitled ad'

  const salary = formatSalary(ad)
  const failed = ad.extraction_status === 'failed'
  const pending = ad.extraction_status === 'pending'
  const extraTech = ad.tech_requirements.length - MAX_TECH
  const hasMode = ad.work_mode != null && ad.work_mode !== 'unknown'

  return (
    <Card sx={failed ? { borderColor: 'error.light', bgcolor: '#FEF2F2' } : undefined}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" component="h2" sx={{ wordBreak: 'break-word' }}>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" component="p">
              Added {formatDate(ad.created_at)}
            </Typography>
          </Box>
          <IconButton
            size="small"
            aria-label={`Actions for ${title}`}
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
          <MenuItem component={RouterLink} to={`/ads/${ad.id}`}>
            <ListItemIcon>
              <ArticleOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Details</ListItemText>
          </MenuItem>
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
        {pending && <Chip size="small" label="Processing…" sx={{ mt: 1 }} />}

        {(ad.company || ad.location || salary) && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2.5 }} sx={{ mt: 1.5 }}>
            {ad.company && <Fact icon={<BusinessOutlinedIcon fontSize="inherit" />}>{ad.company}</Fact>}
            {ad.location && <Fact icon={<PlaceOutlinedIcon fontSize="inherit" />}>{ad.location}</Fact>}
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

        {(hasMode || ad.contract_types.length > 0 || ad.tech_requirements.length > 0) && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2 }}>
            <WorkModeChip mode={ad.work_mode} />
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
    </Card>
  )
}
