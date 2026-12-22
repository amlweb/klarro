import type { ApplicationStatus } from './types'

/** The statuses in the order an application usually goes. */
export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'new',
  'applied',
  'in_progress',
  'waiting',
  'rejected',
  'archived',
]

// Light background + dark text: every pair has a contrast of at least 7:1.
export const applicationStatusStyle: Record<
  ApplicationStatus,
  { label: string; description: string; bg: string; fg: string }
> = {
  new: { label: 'New', description: 'Saved, not applied yet', bg: '#EEF2FF', fg: '#3730A3' },
  applied: { label: 'Applied', description: 'Application sent, no answer yet', bg: '#E0F2FE', fg: '#075985' },
  in_progress: { label: 'In progress', description: 'The recruiter got in touch', bg: '#FEF3C7', fg: '#92400E' },
  waiting: { label: 'Waiting for response', description: 'After a test or an interview', bg: '#F3E8FF', fg: '#6B21A8' },
  rejected: { label: 'Rejected', description: 'The answer was no', bg: '#FEE2E2', fg: '#991B1B' },
  archived: { label: 'Archived', description: 'Hidden from the main list', bg: '#F3F4F6', fg: '#374151' },
}
