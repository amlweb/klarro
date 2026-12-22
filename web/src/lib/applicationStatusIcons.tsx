import type { ReactElement } from 'react'
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined'
import SendOutlinedIcon from '@mui/icons-material/SendOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import type { ApplicationStatus } from './types'

/** An icon for every status, so the status is not shown by colour alone. */
export const applicationStatusIcon: Record<ApplicationStatus, ReactElement> = {
  new: <BookmarkBorderOutlinedIcon />,
  applied: <SendOutlinedIcon />,
  in_progress: <ForumOutlinedIcon />,
  waiting: <HourglassEmptyIcon />,
  rejected: <CancelOutlinedIcon />,
  archived: <Inventory2OutlinedIcon />,
}
