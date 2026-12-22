-- Application tracking: where the user is with each ad.
-- new          = saved, not applied yet
-- applied      = application sent, no answer yet
-- in_progress  = the recruiter got in touch
-- waiting      = waiting for an answer after a test or an interview
-- rejected     = the answer was no
-- archived     = hidden from the main list by the user
alter table public.job_ads
  add column application_status text not null default 'new'
    check (application_status in ('new', 'applied', 'in_progress', 'waiting', 'rejected', 'archived')),
  add column status_changed_at timestamptz not null default now();

create index job_ads_user_status_idx on public.job_ads (user_id, application_status);

-- Keep status_changed_at in step with the status, whoever changes it.
create or replace function public.set_status_changed_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.application_status is distinct from old.application_status then
    new.status_changed_at = now();
  end if;
  return new;
end;
$$;

create trigger job_ads_set_status_changed_at
  before update of application_status on public.job_ads
  for each row execute function public.set_status_changed_at();

-- RLS: the existing owner-only policies on job_ads already cover the new columns.
