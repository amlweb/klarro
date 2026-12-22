import { Chip, type ChipProps } from '@mui/material'
import type { WorkMode } from '../lib/types'

// Light background + dark text: every pair has a contrast of at least 7:1.
const workMode: Record<Exclude<WorkMode, 'unknown'>, { label: string; bg: string; fg: string }> = {
  remote: { label: 'Remote', bg: '#DCFCE7', fg: '#166534' },
  hybrid: { label: 'Hybrid', bg: '#E0F2FE', fg: '#075985' },
  onsite: { label: 'On-site', bg: '#FEF3C7', fg: '#92400E' },
}

/** A coloured chip for the work mode. Renders nothing for null or "unknown". */
export default function WorkModeChip({ mode, size = 'small' }: { mode: WorkMode | null; size?: ChipProps['size'] }) {
  if (!mode || mode === 'unknown') return null
  const { label, bg, fg } = workMode[mode]
  return <Chip size={size} label={label} sx={{ bgcolor: bg, color: fg }} />
}
