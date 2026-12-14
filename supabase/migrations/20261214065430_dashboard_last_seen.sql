begin;
set local lock_timeout = '5s';

create table public.staff_dashboard_presence (
  staff_profile_id uuid primary key references public.staff_profiles(id) on delete cascade,
  last_seen_at timestamptz not null
);
alter table public.staff_dashboard_presence enable row level security;
revoke all on public.staff_dashboard_presence from public, anon, authenticated, service_role;
grant select, insert, update on public.staff_dashboard_presence to service_role;

create function public.record_dashboard_presence(p_profile_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.staff_dashboard_presence as presence (staff_profile_id, last_seen_at)
  select id, statement_timestamp() from public.staff_profiles
  where id = p_profile_id and directory_active is true and auth_user_id is not null
  on conflict (staff_profile_id) do update set last_seen_at = excluded.last_seen_at
  where presence.last_seen_at <= excluded.last_seen_at - interval '5 minutes';
$$;
revoke all on function public.record_dashboard_presence(uuid) from public, anon, authenticated;
grant execute on function public.record_dashboard_presence(uuid) to service_role;

create or replace function public.management_user_activity()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with staff as (
    select p.id, coalesce(nullif(btrim(p.display_name), ''), p.full_name) as name,
      p.role, p.team_division as team, u.last_sign_in_at, presence.last_seen_at
    from public.staff_profiles p
    join auth.users u on u.id = p.auth_user_id
    left join public.staff_dashboard_presence presence on presence.staff_profile_id = p.id
    where p.directory_active is true
  ), events as (
    select created_by_profile_id as profile_id, max(created_at) as at, 'case_follow_up' as kind
    from public.tax_case_progress_entries group by created_by_profile_id
    union all
    select updated_by_profile_id, max(updated_at), 'case_update'
    from public.tax_cases where updated_by_profile_id is not null group by updated_by_profile_id
    union all
    select created_by_profile_id, max(created_at), 'task_created'
    from public.my_work_tasks group by created_by_profile_id
    union all
    select actor_profile_id, max(occurred_at), 'task_completed'
    from public.my_work_task_completion_events where event_type = 'completed' group by actor_profile_id
    union all
    select actor_profile_id, max(occurred_at), 'case_step_completed'
    from public.tax_case_task_timeline where event_type = 'step_completed' and actor_profile_id is not null group by actor_profile_id
  ), latest as (
    select distinct on (profile_id) profile_id, at, kind
    from events where at is not null order by profile_id, at desc, kind
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'name', s.name, 'role', s.role, 'team', s.team,
    'lastSignInAt', s.last_sign_in_at, 'lastSeenAt', s.last_seen_at, 'lastWorkAt', l.at, 'workKind', l.kind
  ) order by l.at desc nulls last, lower(s.name), s.id), '[]'::jsonb)
  from staff s left join latest l on l.profile_id = s.id;
$$;

revoke all on function public.management_user_activity() from public, anon, authenticated;
grant execute on function public.management_user_activity() to service_role;

commit;
