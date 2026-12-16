create table public.team_review_cycles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 160),
  template_version integer not null references public.team_review_templates(version),
  owner_id uuid not null references public.staff_profiles(id),
  sample boolean not null default true,
  short boolean not null default false,
  state text not null default 'open' check (state in ('open','closed','published','cancelled')),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  closed_by uuid references public.staff_profiles(id),
  published_at timestamptz,
  published_by uuid references public.staff_profiles(id)
);
create unique index team_review_one_live on public.team_review_cycles ((true)) where not sample and state in ('open','closed');
create table public.team_review_members (
  cycle_id uuid not null references public.team_review_cycles(id),
  staff_id uuid not null references public.staff_profiles(id),
  name text not null,
  response jsonb,
  submitted_at timestamptz,
  feedback jsonb,
  reviewed_at timestamptz,
  reviewed_by uuid references public.staff_profiles(id),
  primary key (cycle_id, staff_id)
);
create index team_review_member_lookup on public.team_review_members(staff_id,cycle_id);
alter table public.team_review_cycles enable row level security;
alter table public.team_review_members enable row level security;
revoke all on public.team_review_cycles,public.team_review_members from public,anon,authenticated,service_role;
grant select,insert,update on public.team_review_cycles,public.team_review_members to service_role;

create function public.change_team_review(p_actor uuid,p_action text,p_cycle uuid,p_payload jsonb)
returns uuid language plpgsql set search_path = '' as $$
declare
  c public.team_review_cycles;
  actor_role text;
  notice_id uuid;
  target uuid;
  has_response boolean;
begin
  select role into actor_role from public.staff_profiles
  where id = p_actor and directory_active and auth_user_id is not null;
  if not found then raise exception 'Staff access required' using errcode = '42501'; end if;
  if p_action <> 'submit' and actor_role not in ('supervisor','partner') then
    raise exception 'Management access required' using errcode = '42501';
  end if;

  if p_action = 'create' then
    insert into public.team_review_cycles(title,template_version,owner_id,sample,short)
    select p_payload->>'title',t.version,p_actor,(p_payload->>'sample')::boolean,(p_payload->>'short')::boolean
    from public.team_review_templates t where t.version = (p_payload->>'version')::integer
    and t.template->>'scoreDirection' = 'higher-is-better'
    returning * into c;
    if not found then raise exception 'Save a current questionnaire version first' using errcode = '22023'; end if;
    insert into public.team_review_members(cycle_id,staff_id,name)
    select c.id,s.id,coalesce(nullif(s.display_name,''),s.full_name)
    from public.staff_profiles s where s.directory_active and s.auth_user_id is not null and (not c.sample or s.id = p_actor);
  else
    select * into c from public.team_review_cycles where id = p_cycle for update;
    if not found or (c.sample and c.owner_id <> p_actor) then
      raise exception 'Review unavailable' using errcode = '42501';
    end if;
    if p_action = 'submit' and c.state = 'open' then
      update public.team_review_members set response = p_payload, submitted_at = now()
      where cycle_id = c.id and staff_id = p_actor and submitted_at is null;
      if not found then raise exception 'Not invited or already submitted' using errcode = '22023'; end if;
    elsif p_action = 'cancel' and c.state = 'open' then
      update public.team_review_cycles set state = 'cancelled', closed_at = now(), closed_by = p_actor where id = c.id;
    elsif p_action = 'close' and c.state = 'open' then
      select exists(select 1 from public.team_review_members where cycle_id = c.id and submitted_at is not null) into has_response;
      if not has_response then raise exception 'At least one submission is required' using errcode = '22023'; end if;
      update public.team_review_cycles set state = 'closed', closed_at = now(), closed_by = p_actor where id = c.id;
    elsif p_action = 'advice' and c.state = 'closed' then
      target := (p_payload->>'staffId')::uuid;
      update public.team_review_members set feedback = p_payload - 'staffId', reviewed_at = now(), reviewed_by = p_actor
      where cycle_id = c.id and staff_id = target;
      if not found then raise exception 'Member not found' using errcode = '22023'; end if;
    elsif p_action = 'publish' and c.state = 'closed' then
      if exists (select 1 from public.team_review_members where cycle_id = c.id and reviewed_at is null) then
        raise exception 'Review each personal summary before releasing' using errcode = '22023';
      end if;
      update public.team_review_cycles set state = 'published', published_at = now(), published_by = p_actor where id = c.id;
    else
      raise exception 'This action is not available in the current review state' using errcode = '22023';
    end if;
  end if;

  if p_action in ('create','publish') then
    insert into public.announcements(title,message,audience,sender_profile_id,event_key,source_type,source_id)
    values ((case when c.sample then '[TEST] ' else '' end) ||
      (case when p_action = 'create' then 'Evaluasi rekan kerja dibuka' else 'Hasil evaluasi tersedia' end),
      c.title,'all',p_actor,'team-review:' || c.id || ':' || p_action,'team_review',c.id::text)
    returning id into notice_id;
    insert into public.announcement_recipients(announcement_id,staff_profile_id)
    select notice_id,m.staff_id from public.team_review_members m join public.staff_profiles s on s.id = m.staff_id
    where m.cycle_id = c.id and s.directory_active;
  end if;
  return c.id;
end;
$$;
revoke all on function public.change_team_review(uuid,text,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.change_team_review(uuid,text,uuid,jsonb) to service_role;
