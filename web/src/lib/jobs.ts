import { supabase } from './supabase'
import type { ApplicationEvent, ApplicationStatus, JobAd } from './types'

/**
 * Data access for the job_ads table, straight from the browser.
 * Row Level Security makes sure every query sees only the signed-in user's ads.
 * (Extraction goes through our server instead: see api.ts.)
 */

/** All ads of the signed-in user, newest first. Throws on a database error. */
export async function listJobAds(): Promise<JobAd[]> {
  const { data, error } = await supabase
    .from('job_ads')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as JobAd[]
}

/** One ad of the signed-in user, or null if it does not exist (or belongs to someone else). */
export async function getJobAd(id: string): Promise<JobAd | null> {
  const { data, error } = await supabase.from('job_ads').select('*').eq('id', id).maybeSingle()
  // 22P02 = the id is not a valid UUID (e.g. a typo in the URL): treat it as "not found".
  if (error?.code === '22P02') return null
  if (error) throw new Error(error.message)
  return data as JobAd | null
}

/**
 * Deletes one ad of the signed-in user. Throws only on a database error.
 * If no row matches (already deleted, e.g. in another tab), it counts as success:
 * the ad is gone either way, so the UI can remove it.
 */
export async function deleteJobAd(id: string): Promise<void> {
  const { error } = await supabase.from('job_ads').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

/** Sets the application status. The database updates status_changed_at. Returns the updated ad. */
export async function updateApplicationStatus(id: string, status: ApplicationStatus): Promise<JobAd> {
  const { data, error } = await supabase
    .from('job_ads')
    .update({ application_status: status })
    .eq('id', id)
    .select()
    .maybeSingle()
  if (error) throw new Error(error.message)
  // No row: the ad was deleted (e.g. in another tab), or RLS hides it.
  if (!data) throw new Error('This ad no longer exists. Refresh the page.')
  return data as JobAd
}

/** The status history of one ad, newest first. Written by a database trigger, read-only here. */
export async function listApplicationEvents(jobAdId: string): Promise<ApplicationEvent[]> {
  const { data, error } = await supabase
    .from('application_events')
    .select('id, job_ad_id, from_status, to_status, created_at')
    .eq('job_ad_id', jobAdId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as ApplicationEvent[]
}

/** The fields the user can correct by hand in the "Offer" card on the detail view. */
export type JobAdDetailsPatch = Partial<
  Pick<
    JobAd,
    'salary_min' | 'salary_max' | 'salary_currency' | 'salary_period' | 'work_mode' | 'contract_types' | 'location'
  >
>

/** Saves the user's corrections to the extracted fields. Only the given fields change. */
export async function updateJobAdDetails(id: string, patch: JobAdDetailsPatch): Promise<JobAd> {
  const { data, error } = await supabase.from('job_ads').update(patch).eq('id', id).select().maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('This ad no longer exists. Refresh the page.')
  return data as JobAd
}
