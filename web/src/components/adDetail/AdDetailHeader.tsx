import { Alert, Box, Button, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'
import type { JobAd } from '../../lib/types'

/** The company as the heading, the job title below, and a note when the extraction failed or is still running. */
export default function AdDetailHeader({ ad }: { ad: JobAd }) {
  return (
    <>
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

      {ad.extraction_status === 'failed' && (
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
      {ad.extraction_status === 'pending' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          This ad is still being processed. Refresh the page in a moment.
        </Alert>
      )}
    </>
  )
}
