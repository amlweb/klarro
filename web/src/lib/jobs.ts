import { supabase } from './supabase'
import type { JobAd } from './types'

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
