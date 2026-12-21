begin;

-- Preserve the existing summary and expose only the internal staff key for drill-down.
create or replace function public.management_user_activity()
returns jsonb language sql stable security definer set search_path = '' as $$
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
    'staffId', s.id, 'name', s.name, 'role', s.role, 'team', s.team,
    'lastSignInAt', s.last_sign_in_at, 'lastSeenAt', s.last_seen_at, 'lastWorkAt', l.at, 'workKind', l.kind
  ) order by l.at desc nulls last, lower(s.name), s.id), '[]'::jsonb)
  from staff s left join latest l on l.profile_id = s.id;
$$;

create function public.management_user_activity_history(
  p_staff_id uuid, p_category text, p_before_at timestamptz, p_before_key text
)
returns table (at timestamptz, event_key text, category text, kind text)
language sql stable security invoker set search_path = '' as $$
  with events as (
    select created_at as at, 'task:' || id as event_key, 'my_work'::text as category, 'task_created'::text as kind
    from public.my_work_tasks where created_by_profile_id = p_staff_id and p_category in ('all', 'my_work')
    union all
    select occurred_at, 'completion:' || id, 'my_work',
      case event_type when 'completed' then 'task_completed' else 'task_reopened' end
    from public.my_work_task_completion_events where actor_profile_id = p_staff_id and p_category in ('all', 'my_work')
    union all
    select occurred_at, 'step:' || id, 'my_work',
      case event_type when 'step_completed' then 'case_step_completed' else 'case_step_reopened' end
    from public.tax_case_task_timeline
    where actor_profile_id = p_staff_id and event_type in ('step_completed', 'step_reopened') and p_category in ('all', 'my_work')
    union all
    select created_at, 'follow_up:' || id, 'cases', 'case_follow_up'
    from public.tax_case_progress_entries where created_by_profile_id = p_staff_id and p_category in ('all', 'cases')
    union all
    select updated_at, 'case:' || id, 'cases', 'case_update'
    from public.tax_cases where updated_by_profile_id = p_staff_id and p_category in ('all', 'cases')
    union all
    select occurred_at, 'case_workflow:' || id, 'cases', 'case_workflow_update'
    from public.tax_case_workflow_audit where actor_profile_id = p_staff_id and p_category in ('all', 'cases')
    union all
    select created_at, 'operation:' || id, 'operations',
      case when action like 'submitted_review:%' then 'monthly_review_submitted'
        when scope = 'monthly_compliance' then 'monthly_operation'
        else 'annual_operation' end
    from public.operational_workspace_audit where actor_profile_id = p_staff_id
      and scope in ('monthly_compliance', 'annual_accounting', 'annual_tax') and p_category in ('all', 'operations')
    union all
    select created_at, 'claim:' || id, 'operations', 'claim_created'
    from public.monthly_tax_claims where created_by_profile_id = p_staff_id and p_category in ('all', 'operations')
    union all
    select printed_at, 'claim_print:' || id, 'operations', 'claim_print_prepared'
    from public.monthly_tax_claim_prints where printed_by_profile_id = p_staff_id and p_category in ('all', 'operations')
    union all
    select committed_at, 'client_import:' || id, 'clients', 'client_import_committed'
    from public.client_import_batches where imported_by_profile_id = p_staff_id and p_category in ('all', 'clients')
    union all
    select created_at, 'allocation:' || id, 'clients', 'allocation_changed'
    from public.client_pic_allocation_history where changed_by_profile_id = p_staff_id and p_category in ('all', 'clients')
  )
  select e.at, e.event_key, e.category, e.kind
  from events e
  where e.at is not null and (p_before_at is null or (e.at, e.event_key) < (p_before_at, p_before_key))
    and exists (
      select 1 from public.staff_profiles s
      where s.id = p_staff_id and s.directory_active is true and s.auth_user_id is not null
    )
  order by e.at desc, e.event_key desc
  limit 51;
$$;

revoke all on function public.management_user_activity() from public, anon, authenticated;
revoke all on function public.management_user_activity_history(uuid, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.management_user_activity() to service_role;
grant execute on function public.management_user_activity_history(uuid, text, timestamptz, text) to service_role;

commit;
