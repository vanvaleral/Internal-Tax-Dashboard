alter table public.team_review_members
  add column review_role text;

-- Capture the evaluated role when the roster is created; later promotions
-- must not change who sees or is eligible for a question in that cycle.
create function public.capture_team_review_role()
returns trigger language plpgsql set search_path = '' as $$
begin
  select lower(role::text) into new.review_role
    from public.staff_profiles where id = new.staff_id;
  return new;
end;
$$;
revoke all on function public.capture_team_review_role() from public,anon,authenticated;
create trigger team_review_capture_role before insert on public.team_review_members
for each row execute function public.capture_team_review_role();
