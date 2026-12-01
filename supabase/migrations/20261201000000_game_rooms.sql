-- Game master rooms.
--   * a game master creates a room for one system and shares its 6-character code
--   * players join with a code and one of their characters (of that room's system)
--   * the game master reads every joined character through get_room_roster; no policy on
--     character_sheets or users is loosened, so characters stay private to everyone else

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  -- Validated against the known systems by the app and by join_room (a joined character's
  -- system_type is already restricted by character_sheets_known_system).
  system_type text not null check (length(trim(system_type)) > 0),
  name text not null check (char_length(trim(name)) between 1 and 60),
  code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  created_at timestamptz not null default now()
);

create index rooms_owner_created_idx on public.rooms (owner_id, created_at desc);

create table public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  character_id uuid not null references public.character_sheets(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index room_members_user_idx on public.room_members (user_id);
create index room_members_character_idx on public.room_members (character_id);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;

-- Policy helpers. Each policy reads the *other* table, so they run as security definer to
-- avoid rooms <-> room_members policy recursion.
create or replace function public.is_room_owner(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.rooms
    where id = p_room_id and owner_id = (select auth.uid())
  );
$$;

create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.room_members
    where room_id = p_room_id and user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_room_owner(uuid) from public, anon;
revoke all on function public.is_room_member(uuid) from public, anon;
grant execute on function public.is_room_owner(uuid) to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;

create policy "rooms_select_owner_or_member"
  on public.rooms for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_room_member(id));

create policy "rooms_insert_own"
  on public.rooms for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "rooms_delete_own"
  on public.rooms for delete to authenticated
  using (owner_id = (select auth.uid()));

-- Members may see (and leave with) their own membership; the owner sees and can remove everyone's.
create policy "room_members_select_own_or_owner"
  on public.room_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_room_owner(room_id));

create policy "room_members_delete_own_or_owner"
  on public.room_members for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_room_owner(room_id));

-- Memberships are only ever created through join_room below (no insert/update policy or grant).
revoke all on public.rooms from anon, authenticated;
grant select on public.rooms to authenticated;
grant insert (owner_id, system_type, name, code) on public.rooms to authenticated;
grant delete on public.rooms to authenticated;

revoke all on public.room_members from anon, authenticated;
grant select, delete on public.room_members to authenticated;

-- ------------------------------------------------------------------ functions

-- What a player needs to see after typing a code, before they commit to joining.
create or replace function public.peek_room(p_code text)
returns table (id uuid, name text, system_type text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication_required';
  end if;

  return query
    select r.id, r.name, r.system_type
    from public.rooms r
    where r.code = upper(trim(p_code));
end;
$$;

create or replace function public.join_room(p_code text, p_character_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  target_room public.rooms;
  target_character public.character_sheets;
begin
  if current_user_id is null then
    raise exception 'authentication_required';
  end if;

  select * into target_room from public.rooms where code = upper(trim(p_code));
  if not found then
    raise exception 'room_not_found';
  end if;

  if target_room.owner_id = current_user_id then
    raise exception 'own_room';
  end if;

  select * into target_character
  from public.character_sheets
  where id = p_character_id and user_id = current_user_id;
  if not found then
    raise exception 'character_not_found';
  end if;

  if target_character.system_type <> target_room.system_type then
    raise exception 'character_system_mismatch';
  end if;

  -- Joining again swaps the player's character instead of adding a second one.
  insert into public.room_members (room_id, user_id, character_id)
  values (target_room.id, current_user_id, target_character.id)
  on conflict (room_id, user_id)
  do update set character_id = excluded.character_id, joined_at = now();

  return target_room.id;
end;
$$;

-- Every player in a room with their character's full sheet. Room owner only.
create or replace function public.get_room_roster(p_room_id uuid)
returns table (
  user_id uuid,
  display_name text,
  character_id uuid,
  character_name text,
  system_type text,
  stats_json jsonb,
  avatar_path text,
  joined_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication_required';
  end if;

  if not exists (
    select 1 from public.rooms r
    where r.id = p_room_id and r.owner_id = auth.uid()
  ) then
    raise exception 'not_room_owner';
  end if;

  return query
    select
      m.user_id,
      u.display_name,
      c.id,
      c.name,
      c.system_type,
      c.stats_json,
      c.avatar_path,
      m.joined_at
    from public.room_members m
    join public.users u on u.id = m.user_id
    join public.character_sheets c on c.id = m.character_id
    where m.room_id = p_room_id
    order by m.joined_at;
end;
$$;

revoke all on function public.peek_room(text) from public, anon;
revoke all on function public.join_room(text, uuid) from public, anon;
revoke all on function public.get_room_roster(uuid) from public, anon;
grant execute on function public.peek_room(text) to authenticated;
grant execute on function public.join_room(text, uuid) to authenticated;
grant execute on function public.get_room_roster(uuid) to authenticated;
