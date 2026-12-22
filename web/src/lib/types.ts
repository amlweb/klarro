export type WorkMode = 'remote' | 'hybrid' | 'onsite' | 'unknown'
export type ExtractionStatus = 'pending' | 'done' | 'failed'
export type ApplicationStatus = 'new' | 'applied' | 'in_progress' | 'waiting' | 'rejected' | 'archived'

/** One change in the application timeline (table application_events, written by a DB trigger). */
export interface ApplicationEvent {
  id: string
  job_ad_id: string
  /** null = the ad was just created */
  from_status: ApplicationStatus | null
  to_status: ApplicationStatus
  created_at: string
}

export interface JobAd {
  id: string
  user_id: string
  source_url: string | null
  raw_text: string | null
  extraction_status: ExtractionStatus
  title: string | null
  company: string | null
  location: string | null
  work_mode: WorkMode | null
  contract_types: string[]
  seniority: string | null
  salary_min: number | null
  salary_max: number | null
  salary_currency: string | null
  salary_period: string | null
  benefits: string[]
  tech_requirements: string[]
  nice_to_have: string[]
  /** Claude's short summary of the role, from the ad. null = not in the ad. */
  job_description: string | null
  /** Claude's short summary of the hiring company, from the ad. null = not in the ad. */
  company_description: string | null
  application_status: ApplicationStatus
  status_changed_at: string
  created_at: string
  updated_at: string
}
