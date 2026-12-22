-- Timeline of application status changes: one row per change.
-- Rows are written only by the triggers below (security definer), never by the app directly,
-- so the history cannot be edited or faked from the browser. Users can only read their own rows.
create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  job_ad_id uuid not null references public.job_ads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  -- null = the ad was just created
  from_status text
    check (from_status in ('new', 'applied', 'in_progress', 'waiting', 'rejected', 'archived')),
  to_status text not null
    check (to_status in ('new', 'applied', 'in_progress', 'waiting', 'rejected', 'archived')),
  created_at timestamptz not null default now()
);

create index application_events_ad_idx on public.application_events (job_ad_id, created_at);
create index application_events_user_idx on public.application_events (user_id);

-- Row Level Security: read own rows only. No insert/update/delete policies on purpose.
alter table public.application_events enable row level security;

create policy "Users read own application events" on public.application_events
  for select to authenticated using ((select auth.uid()) = user_id);

-- Write an event when an ad is created, and whenever its status changes.
create or replace function public.log_application_event()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_events (job_ad_id, user_id, from_status, to_status, created_at)
    values (new.id, new.user_id, null, new.application_status, new.created_at);
  elsif new.application_status is distinct from old.application_status then
    insert into public.application_events (job_ad_id, user_id, from_status, to_status, created_at)
    values (new.id, new.user_id, old.application_status, new.application_status, new.status_changed_at);
  end if;
  return null;
end;
$$;

-- Only the triggers call this function.
revoke execute on function public.log_application_event() from public, anon, authenticated;

create trigger job_ads_log_created
  after insert on public.job_ads
  for each row execute function public.log_application_event();

create trigger job_ads_log_status_change
  after update of application_status on public.job_ads
  for each row execute function public.log_application_event();

-- Backfill for ads that existed before this migration:
-- a "created" event, plus the move to the current status if it is not "new".
insert into public.application_events (job_ad_id, user_id, from_status, to_status, created_at)
select id, user_id, null, 'new', created_at from public.job_ads;

insert into public.application_events (job_ad_id, user_id, from_status, to_status, created_at)
select id, user_id, 'new', application_status, status_changed_at
from public.job_ads
where application_status <> 'new';
