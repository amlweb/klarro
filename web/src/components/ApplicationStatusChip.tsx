import { useState, type ReactElement } from 'react'
import { Box, Chip, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined'
import SendOutlinedIcon from '@mui/icons-material/SendOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import CheckIcon from '@mui/icons-material/Check'
import { adLabel } from '../lib/format'
import { APPLICATION_STATUSES, applicationStatusStyle } from '../lib/applicationStatus'
import type { ApplicationStatus, JobAd } from '../lib/types'

/** An icon for every status, so the status is not shown by colour alone. */
const applicationStatusIcon: Record<ApplicationStatus, ReactElement> = {
  new: <BookmarkBorderOutlinedIcon />,
  applied: <SendOutlinedIcon />,
  in_progress: <ForumOutlinedIcon />,
  waiting: <HourglassEmptyIcon />,
  rejected: <CancelOutlinedIcon />,
  archived: <Inventory2OutlinedIcon />,
}

interface Props {
  ad: Pick<JobAd, 'id' | 'title' | 'company' | 'application_status'>
  /** Called with the status the user picked. The parent saves it (see useApplicationStatus). */
  onSelect: (status: ApplicationStatus) => void
  /** True while a status change for this ad is being saved. */
  busy?: boolean
}

/** The application status as a chip. Click it to pick a new status from a menu. */
export default function ApplicationStatusChip({ ad, onSelect, busy = false }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const open = anchor !== null
  const menuId = `status-menu-${ad.id}`
  const current = applicationStatusStyle[ad.application_status]

  function choose(status: ApplicationStatus) {
    setAnchor(null)
    onSelect(status)
  }

  return (
    <>
      <Chip
        size="small"
        icon={applicationStatusIcon[ad.application_status]}
        label={
          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center' }}>
            {current.label}
            <ArrowDropDownIcon sx={{ fontSize: 18, mr: -0.75 }} aria-hidden />
          </Box>
        }
        disabled={busy}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label={`Application status: ${current.label}. Change status for ${adLabel(ad)}`}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        aria-expanded={open || undefined}
        sx={{
          height: 24,
          bgcolor: current.bg,
          color: current.fg,
          fontWeight: 600,
          '&:hover, &:focus-visible': { bgcolor: current.bg, filter: 'brightness(0.96)' },
          '& .MuiChip-icon': { color: 'inherit', fontSize: 16, ml: 0.75 },
        }}
      />
      <Menu id={menuId} anchorEl={anchor} open={open} onClose={() => setAnchor(null)}>
        {APPLICATION_STATUSES.map((status) => {
          const style = applicationStatusStyle[status]
          const selected = status === ad.application_status
          return (
            <MenuItem key={status} selected={selected} onClick={() => choose(status)}>
              <ListItemIcon sx={{ color: style.fg }}>{applicationStatusIcon[status]}</ListItemIcon>
              <ListItemText primary={style.label} secondary={style.description} />
              {selected && <CheckIcon fontSize="small" sx={{ ml: 2, color: 'primary.main' }} aria-label="current" />}
            </MenuItem>
          )
        })}
      </Menu>
    </>
  )
}
