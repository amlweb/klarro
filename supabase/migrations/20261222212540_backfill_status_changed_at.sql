-- The previous migration gave every existing ad status_changed_at = the time the migration ran.
-- Those ads have had their status ('new') since they were created, so use created_at instead.
-- Only rows that still have the default value from that migration are changed.
update public.job_ads
set status_changed_at = created_at
where application_status = 'new'
  and status_changed_at > created_at;
