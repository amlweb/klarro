import type { WorkMode } from './types'

/** The work modes in the order they are offered in forms. */
export const WORK_MODES: WorkMode[] = ['remote', 'hybrid', 'onsite', 'unknown']

// Light background + dark text: every pair has a contrast of at least 7:1.
/** Label and chip colours for each work mode. The one place to change them. */
export const workModeStyle: Record<WorkMode, { label: string; bg: string; fg: string }> = {
  remote: { label: 'Remote', bg: '#DCFCE7', fg: '#166534' },
  hybrid: { label: 'Hybrid', bg: '#E0F2FE', fg: '#075985' },
  onsite: { label: 'On-site', bg: '#FEF3C7', fg: '#92400E' },
  unknown: { label: 'Not mentioned', bg: '#F3F4F6', fg: '#374151' },
}
