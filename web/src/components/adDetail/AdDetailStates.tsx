import { Alert, Box, Skeleton, Typography } from '@mui/material'
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined'
import BackButton from './BackButton'

/** Shown while the ad loads. */
export function AdDetailSkeleton() {
  return (
    <Box aria-busy="true">
      <Skeleton width={140} height={36} sx={{ mb: 2 }} />
      <Skeleton width="70%" height={48} />
      <Skeleton width="40%" height={28} sx={{ mb: 4 }} />
      <Skeleton variant="rounded" height={240} sx={{ borderRadius: 3 }} />
    </Box>
  )
}

/** Shown when the ad could not be loaded. */
export function AdDetailError({ message }: { message: string }) {
  return (
    <>
      <BackButton />
      <Alert severity="error">{message}</Alert>
    </>
  )
}

/** Shown when there is no such ad (deleted, someone else's, or a wrong link). */
export function AdNotFound() {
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
