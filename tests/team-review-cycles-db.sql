\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role;
create table public.staff_profiles (id uuid primary key, role text not null, directory_active boolean not null,
  auth_user_id uuid, display_name text, full_name text not null);
create table public.team_review_templates (version integer primary key, template jsonb not null);
create table public.announcements (id uuid primary key default gen_random_uuid(), title text not null, message text not null,
  audience text not null, sender_profile_id uuid not null, event_key text unique not null, source_type text, source_id text);
create table public.announcement_recipients (
  announcement_id uuid references public.announcements(id), staff_profile_id uuid references public.staff_profiles(id),
  primary key(announcement_id,staff_profile_id));
\ir ../supabase/migrations/20261216070000_team_review_cycles.sql
\ir ../supabase/migrations/20261221025142_archive_team_review_cycles.sql
\ir ../supabase/migrations/20261221025145_team_review_member_role.sql
\ir ../supabase/migrations/20261221025247_team_review_private_test_roster.sql
insert into public.team_review_templates values (1,'{"scoreDirection":"higher-is-better"}');

do $$
declare
  supervisor uuid := gen_random_uuid();
  colleague uuid := gen_random_uuid();
  other_manager uuid := gen_random_uuid();
  sample_id uuid;
  live uuid;
  opt jsonb := '{"title":"Fixture","version":1,"sample":true,"short":true}';
begin
  insert into public.staff_profiles values (supervisor,'supervisor',true,gen_random_uuid(),null,'Owner'),
    (colleague,'staff',true,gen_random_uuid(),null,'Participant'),
    (other_manager,'partner',true,gen_random_uuid(),null,'Other manager'),
    (gen_random_uuid(),'staff',false,gen_random_uuid(),null,'Inactive'),
    (gen_random_uuid(),'staff',true,null,null,'Unregistered');
  if has_function_privilege('authenticated','public.change_team_review(uuid,text,uuid,jsonb)','execute')
    or has_table_privilege('authenticated','public.team_review_members','select') then
    raise exception 'Direct staff access must be denied';
  end if;
  sample_id := public.change_team_review(supervisor,'create',null,opt);
  if (select count(*) from public.team_review_members where cycle_id=sample_id) <> 2 or
     not exists (select 1 from public.team_review_members where cycle_id=sample_id and staff_id=colleague) or
     exists (select 1 from public.team_review_members where cycle_id=sample_id and staff_id=other_manager) or
     (select count(*) from public.announcement_recipients r join public.announcements a on r.announcement_id=a.id
       where a.source_id=sample_id::text and r.staff_profile_id=supervisor) <> 1 then
    raise exception 'Test invitation must only reach owner';
  end if;
  update public.staff_profiles set role='leader' where id=colleague;
  if not exists (select 1 from public.team_review_members where cycle_id=sample_id and staff_id=colleague and review_role='staff') then
    raise exception 'Role should be captured when the test roster is created';
  end if;
  begin
    perform public.change_team_review(colleague,'submit',sample_id,'{}');
    raise exception 'A colleague on the test roster must not be able to submit';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.change_team_review(other_manager,'submit',sample_id,'{}');
    raise exception 'Other manager should not enter test';
  exception when insufficient_privilege then null;
  end;
  perform public.change_team_review(supervisor,'submit',sample_id,'{}');
  begin
    perform public.change_team_review(supervisor,'submit',sample_id,'{}');
    raise exception 'Duplicate submission accepted';
  exception when invalid_parameter_value then null;
  end;
  perform public.change_team_review(supervisor,'close',sample_id,'{}');
  begin
    perform public.change_team_review(supervisor,'publish',sample_id,'{}');
    raise exception 'Release accepted without review';
  exception when invalid_parameter_value then null;
  end;
  perform public.change_team_review(supervisor,'advice',sample_id,jsonb_build_object('staffId',supervisor,'advice','Just for the owner'));
  perform public.change_team_review(supervisor,'publish',sample_id,'{}');
  begin
    perform public.archive_team_review(supervisor,sample_id);
    raise exception 'Published cycle was archived';
  exception when invalid_parameter_value then null;
  end;
  if (select c.state from public.team_review_cycles c where c.id=sample_id and c.sample) <> 'published' or
     (select count(*) from public.announcement_recipients r join public.announcements a on r.announcement_id=a.id
       where a.source_id=sample_id::text) <> 2 or
     exists (select 1 from public.announcement_recipients r join public.announcements a on r.announcement_id=a.id
       where a.source_id=sample_id::text and r.staff_profile_id<>supervisor) then
    raise exception 'Expected private invitation and release';
  end if;
  live := public.change_team_review(supervisor,'create',null,opt || '{"sample":false}');
  if (select count(*) from public.team_review_members where cycle_id=live) <> 3 then
    raise exception 'Live roster must contain all active sign-in accounts';
  end if;
  begin
    perform public.change_team_review(colleague,'close',live,'{}');
    raise exception 'Staff should not close a live review';
  exception when insufficient_privilege then null;
  end;
  perform public.change_team_review(colleague,'submit',live,'{"example":true}');
  perform public.change_team_review(supervisor,'close',live,'{}');
  perform public.archive_team_review(supervisor,live);
  if not exists (select 1 from public.team_review_cycles where id=live and archived_at is not null
    and archived_by=supervisor and archived_from='closed' and state='cancelled') or
    not exists (select 1 from public.team_review_members where cycle_id=live and staff_id=colleague and submitted_at is not null) then
    raise exception 'Archive did not preserve the review and its response';
  end if;
  begin
    perform public.change_team_review(supervisor,'publish',live,'{}');
    raise exception 'Archived cycle can still be published';
  exception when invalid_parameter_value then null;
  end;
  perform public.change_team_review(supervisor,'create',null,opt || '{"sample":false}');
end;
$$;
rollback;
