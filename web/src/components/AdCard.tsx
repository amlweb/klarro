import type { ReactNode } from 'react'
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined'
import type { JobAd, WorkMode } from '../lib/types'
import { formatDate, formatSalary } from '../lib/format'

/** How many tech skills to show before "+N". */
const MAX_TECH = 6

// Light background + dark text: every pair has a contrast of at least 7:1.
const workMode: Record<Exclude<WorkMode, 'unknown'>, { label: string; bg: string; fg: string }> = {
  remote: { label: 'Remote', bg: '#DCFCE7', fg: '#166534' },
  hybrid: { label: 'Hybrid', bg: '#E0F2FE', fg: '#075985' },
  onsite: { label: 'On-site', bg: '#FEF3C7', fg: '#92400E' },
}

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

export default function AdCard({ ad }: { ad: JobAd }) {
  const salary = formatSalary(ad)
  const failed = ad.extraction_status === 'failed'
  const pending = ad.extraction_status === 'pending'
  const extraTech = ad.tech_requirements.length - MAX_TECH
  const mode = ad.work_mode && ad.work_mode !== 'unknown' ? workMode[ad.work_mode] : null

  return (
    // No hover effect yet: the card is not clickable. Add one together with the detail view (/ads/:id).
    <Card sx={failed ? { borderColor: 'error.light', bgcolor: '#FEF2F2' } : undefined}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h6" component="h2" sx={{ wordBreak: 'break-word' }}>
            {ad.title ?? ad.source_url ?? 'Untitled ad'}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap', pt: 0.5 }}>
            {formatDate(ad.created_at)}
          </Typography>
        </Stack>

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

        {(mode || ad.contract_types.length > 0 || ad.tech_requirements.length > 0) && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 2 }}>
            {mode && <Chip size="small" label={mode.label} sx={{ bgcolor: mode.bg, color: mode.fg }} />}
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
    </Card>
  )
}
