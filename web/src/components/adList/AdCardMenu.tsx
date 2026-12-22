import { useState } from 'react'
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import { Link as RouterLink, useLocation } from 'react-router'
import type { FromListState } from '../../lib/listState'
import { adLabel } from '../../lib/format'
import type { JobAd } from '../../lib/types'
import DeleteAdDialog from '../DeleteAdDialog'
import ReanalyzeAdDialog from '../ReanalyzeAdDialog'

interface Props {
  ad: JobAd
  /** True while a status change saves: Archive waits for it. */
  statusBusy: boolean
  onArchive: () => void
  onDeleted: () => void
  onReanalyzed: (ad: JobAd) => void
}

/** The card's ⋮ menu: Details, Archive, Analyse again and Delete (the last two ask for confirmation). */
export default function AdCardMenu({ ad, statusBusy, onArchive, onDeleted, onReanalyzed }: Props) {
  const location = useLocation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [dialog, setDialog] = useState<'delete' | 'reanalyze' | null>(null)
  const open = anchor !== null
  const menuId = `ad-menu-${ad.id}`

  /** Closes the menu, then runs the action. */
  const pick = (action: () => void) => () => {
    setAnchor(null)
    action()
  }

  return (
    <>
      <IconButton
        size="small"
        aria-label={`Actions for ${adLabel(ad)}`}
        aria-haspopup="menu"
        aria-controls={open ? menuId : undefined}
        aria-expanded={open || undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ mt: -0.5, mr: -1 }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        id={menuId}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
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
          <MenuItem disabled={statusBusy} onClick={pick(onArchive)}>
            <ListItemIcon>
              <ArchiveOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Archive</ListItemText>
          </MenuItem>
        )}
        {/* Needs the saved text or the link; an ad always has one of them. */}
        {(ad.raw_text || ad.source_url) && (
          <MenuItem onClick={pick(() => setDialog('reanalyze'))}>
            <ListItemIcon>
              <AutorenewOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Analyse again</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={pick(() => setDialog('delete'))} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <DeleteAdDialog
        ad={ad}
        open={dialog === 'delete'}
        onClose={() => setDialog(null)}
        onDeleted={() => {
          setDialog(null)
          onDeleted()
        }}
      />
      <ReanalyzeAdDialog
        ad={ad}
        open={dialog === 'reanalyze'}
        onClose={() => setDialog(null)}
        onDone={(updated) => {
          setDialog(null)
          onReanalyzed(updated)
        }}
      />
    </>
  )
}
