-- Limit AI portraits per character (on top of the existing per-user daily limit).
--
-- Every reservation already lives in public.portrait_requests, so a character's usage is simply
-- the number of rows that point at it. The table has no client grants, so the count cannot be
-- tampered with. `on delete set null` keeps the rows when a character is deleted: otherwise
-- deleting characters would reset the user's daily limit.

alter table public.portrait_requests
  add column character_id uuid references public.character_sheets(id) on delete set null;

create index portrait_requests_character_idx on public.portrait_requests (character_id);

-- The old single-argument version knew nothing about characters.
drop function public.reserve_portrait_slot(integer);

-- Atomically checks ownership, the per-character limit and the daily limit, then records the request.
create or replace function public.reserve_portrait_slot(
  p_character_id uuid,
  p_character_limit integer,
  p_daily_limit integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  character_used integer;
  daily_used integer;
  slot_id uuid;
begin
  if current_user_id is null then
    raise exception 'authentication_required';
  end if;

  if not exists (
    select 1 from public.character_sheets
    where id = p_character_id and user_id = current_user_id
  ) then
    raise exception 'character_not_found';
  end if;

  -- Serialise concurrent requests from the same user so they cannot both slip under a limit.
  perform pg_advisory_xact_lock(hashtext(current_user_id::text));

  select count(*) into character_used
  from public.portrait_requests
  where user_id = current_user_id and character_id = p_character_id;

  if character_used >= greatest(p_character_limit, 0) then
    raise exception 'character_portrait_limit_reached';
  end if;

  select count(*) into daily_used
  from public.portrait_requests
  where user_id = current_user_id
    and created_at > now() - interval '24 hours';

  if daily_used >= greatest(p_daily_limit, 0) then
    raise exception 'portrait_limit_reached';
  end if;

  insert into public.portrait_requests (user_id, character_id)
  values (current_user_id, p_character_id)
  returning id into slot_id;

  return slot_id;
end;
$$;

-- How many portraits a character has used (the UI shows "n of 2").
create or replace function public.count_character_portraits(p_character_id uuid)
returns integer
language sql
security definer
set search_path = ''
stable
as $$
  select count(*)::integer
  from public.portrait_requests
  where user_id = auth.uid() and character_id = p_character_id;
$$;

revoke all on function public.reserve_portrait_slot(uuid, integer, integer) from public, anon;
revoke all on function public.count_character_portraits(uuid) from public, anon;
grant execute on function public.reserve_portrait_slot(uuid, integer, integer) to authenticated;
grant execute on function public.count_character_portraits(uuid) to authenticated;
