-- Run only against a fresh, disposable local database.
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users (id uuid primary key, last_sign_in_at timestamptz);
create table public.staff_profiles (id uuid primary key, auth_user_id uuid, display_name text, full_name text, role text, team_division text, directory_active boolean);
create table public.tax_case_progress_entries (created_by_profile_id uuid, created_at timestamptz);
create table public.tax_cases (updated_by_profile_id uuid, updated_at timestamptz);
create table public.my_work_tasks (created_by_profile_id uuid, created_at timestamptz);
create table public.my_work_task_completion_events (actor_profile_id uuid, occurred_at timestamptz, event_type text);
create table public.tax_case_task_timeline (actor_profile_id uuid, occurred_at timestamptz, event_type text);

insert into auth.users values
  ('00000000-0000-0000-0000-000000000001', '2026-12-14 04:00Z'),
  ('00000000-0000-0000-0000-000000000002', null),
  ('00000000-0000-0000-0000-000000000003', '2026-12-14 05:00Z');
insert into public.staff_profiles
  select id, id, null, 'Staff ' || right(id::text, 1), 'staff', 'Tax Team', right(id::text, 1) <> '3' from auth.users;
insert into public.tax_case_progress_entries values ('00000000-0000-0000-0000-000000000001', '2026-12-13 08:00Z');
insert into public.my_work_task_completion_events values
  ('00000000-0000-0000-0000-000000000001', '2026-12-14 02:00Z', 'completed');
insert into public.tax_case_task_timeline values
  ('00000000-0000-0000-0000-000000000001', '2026-12-14 03:00Z', 'step_snapshot'),
  (null, '2026-12-14 03:30Z', 'step_completed');

\ir ../../supabase/migrations/20261214063520_management_user_activity.sql

do $$
begin
  if has_function_privilege('anon','public.management_user_activity()','execute')
    or has_function_privilege('authenticated','public.management_user_activity()','execute') then
    raise exception 'browser roles must not have RPC access';
  end if;
end $$;

set role service_role;
do $$
declare report jsonb := public.management_user_activity();
begin
  if jsonb_array_length(report) <> 2
    or report->0->>'name' is distinct from 'Staff 1'
    or report->0->>'workKind' is distinct from 'task_completed'
    or (report->0->>'lastSignInAt')::timestamptz is distinct from '2026-12-14 04:00Z'::timestamptz
    or (report->0->>'lastWorkAt')::timestamptz is distinct from '2026-12-14 02:00Z'::timestamptz
    or report->1->'lastWorkAt' is distinct from 'null'::jsonb then
    raise exception 'unexpected activity summary: %', report;
  end if;
end $$;
reset role;
