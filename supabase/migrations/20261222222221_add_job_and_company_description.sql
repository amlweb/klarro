-- Short descriptions of the role and of the hiring company, written by Claude from the ad
-- when it is analysed. null = the ad says nothing about it (or the ad was added before this migration).
alter table public.job_ads
  add column job_description text,
  add column company_description text;
