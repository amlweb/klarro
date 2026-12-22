import { Button } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link as RouterLink, useLocation } from 'react-router'
import { listUrlFrom } from '../../lib/listState'

/** "Back to my ads": returns to the same list the user came from (tab, search and filter), or plain /ads. */
export default function BackButton() {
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
