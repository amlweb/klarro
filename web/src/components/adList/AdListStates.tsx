import { Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import PostAddOutlinedIcon from '@mui/icons-material/PostAddOutlined'
import { Link as RouterLink } from 'react-router'
import type { ListView } from '../../hooks/useAdListFilters'

/** Placeholder cards while the list loads. */
export function AdListSkeleton() {
  return (
    <Stack spacing={2} aria-hidden>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} variant="rounded" height={132} sx={{ borderRadius: 3 }} />
      ))}
    </Stack>
  )
}

/** The user has no ads at all yet: explain the app and offer the first step. */
export function NoAdsYet() {
  return (
    <Box sx={{ py: 8, px: 3, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 3 }}>
      <Box
        aria-hidden
        sx={{
          width: 56,
          height: 56,
          mx: 'auto',
          mb: 2,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'primary.light',
          color: 'primary.main',
        }}
      >
        <PostAddOutlinedIcon />
      </Box>
      <Typography variant="h6" component="h2">
        No job ads yet
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3, maxWidth: 420, mx: 'auto' }}>
        Paste a link or the text of a job ad, and Klarro will pull out the key facts for you.
      </Typography>
      <Button component={RouterLink} to="/ads/new" variant="contained" startIcon={<AddIcon />}>
        Add your first ad
      </Button>
    </Box>
  )
}

/** The open tab has no ads (the user has ads, but all on the other tab). */
export function EmptyTab({ view }: { view: ListView }) {
  return (
    <Typography color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
      {view === 'archived'
        ? 'No archived ads. Archive an ad from its ⋮ menu to hide it from the active list.'
        : 'No active applications. Add a new ad, or move one back from the archive.'}
    </Typography>
  )
}

/** The tab has ads, but none match the search and filter. */
export function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <Box sx={{ py: 6, textAlign: 'center' }}>
      <Typography color="text.secondary">No ads match your search and filters.</Typography>
      <Button onClick={onClear} sx={{ mt: 1 }}>
        Clear filters
      </Button>
    </Box>
  )
}
