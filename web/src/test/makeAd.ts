import type { JobAd } from '../lib/types'

/** A complete JobAd for tests: every field filled with a neutral value, then the given overrides. */
export function makeAd(overrides: Partial<JobAd> = {}): JobAd {
  return {
    id: 'ad-1',
    user_id: 'user-1',
    source_url: null,
    raw_text: null,
    extraction_status: 'done',
    title: null,
    company: null,
    location: null,
    work_mode: null,
    contract_types: [],
    seniority: null,
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    salary_period: null,
    benefits: [],
    tech_requirements: [],
    nice_to_have: [],
    job_description: null,
    company_description: null,
    application_status: 'new',
    status_changed_at: '2026-12-01T10:00:00Z',
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-01T10:00:00Z',
    ...overrides,
  }
}
