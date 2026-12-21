alter table public.team_review_cycles
  add column archived_at timestamptz,
  add column archived_by uuid references public.staff_profiles(id),
  add column archived_from text check (archived_from in ('open','closed','cancelled'));

create function public.archive_team_review(p_actor uuid, p_cycle uuid)
returns uuid language plpgsql set search_path = '' as $$
declare
  target public.team_review_cycles;
begin
  if not exists (
    select 1 from public.staff_profiles
    where id = p_actor and directory_active and auth_user_id is not null
      and role in ('supervisor','partner')
  ) then
    raise exception 'Management access required' using errcode = '42501';
  end if;

  select * into target from public.team_review_cycles where id = p_cycle for update;
  if not found or (target.sample and target.owner_id <> p_actor) then
    raise exception 'Review unavailable' using errcode = '42501';
  end if;
  if target.state = 'published' then
    raise exception 'Hasil yang sudah dirilis tidak dapat dihapus.' using errcode = '22023';
  end if;
  if target.archived_at is not null then return target.id; end if;

  update public.team_review_cycles
  set state = 'cancelled', archived_at = now(), archived_by = p_actor, archived_from = target.state
  where id = target.id;
  return target.id;
end;
$$;

revoke all on function public.archive_team_review(uuid,uuid) from public,anon,authenticated;
grant execute on function public.archive_team_review(uuid,uuid) to service_role;
