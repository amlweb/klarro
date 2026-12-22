import { Chip, type ChipProps } from '@mui/material'
import type { WorkMode } from '../lib/types'
import { workModeStyle } from '../lib/workMode'

/** A coloured chip for the work mode. Renders nothing for null or "unknown". */
export default function WorkModeChip({ mode, size = 'small' }: { mode: WorkMode | null; size?: ChipProps['size'] }) {
  if (!mode || mode === 'unknown') return null
  const { label, bg, fg } = workModeStyle[mode]
  return <Chip size={size} label={label} sx={{ bgcolor: bg, color: fg }} />
}
