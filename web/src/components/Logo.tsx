import { Box, Typography } from '@mui/material'
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined'

/** The Klarro mark: an icon in a rounded square + the name. */
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        aria-hidden
        sx={{
          width: size,
          height: size,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          color: 'primary.contrastText',
          background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 60%, #4338CA 100%)',
        }}
      >
        <WorkOutlineIcon sx={{ fontSize: size * 0.58 }} />
      </Box>
      <Typography component="span" sx={{ fontWeight: 700, fontSize: size * 0.6, letterSpacing: '-0.02em' }}>
        Klarro
      </Typography>
    </Box>
  )
}
