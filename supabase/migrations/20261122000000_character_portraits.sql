-- AI-generated character portraits.
--   * character_sheets.avatar_path points at a file in the public `character-portraits` bucket
--   * a per-user daily limit protects the image-generation budget

alter table public.character_sheets add column avatar_path text;

-- A character's portrait must live in its owner's folder and be named <uuid>.jpg|png|webp,
-- the shape the server generates (no nested paths, no "..").
alter table public.character_sheets
  add constraint character_sheets_avatar_path_own_folder
  check (
    avatar_path is null
    or avatar_path ~ ('^' || user_id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
  );

grant update (avatar_path) on public.character_sheets to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('character-portraits', 'character-portraits', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public bucket => readable via the public URL. Signed-in users manage only their own folder.
create policy "portraits_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'character-portraits'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "portraits_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'character-portraits'
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
  );

create policy "portraits_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'character-portraits'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ---------------------------------------------------------------- daily limit

create table public.portrait_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index portrait_requests_user_created_idx
  on public.portrait_requests (user_id, created_at desc);

-- No policies and no grants: clients can only reach this table through the functions below.
alter table public.portrait_requests enable row level security;
revoke all on public.portrait_requests from anon, authenticated;

-- Atomically checks the caller's last-24h usage and records a new request.
create or replace function public.reserve_portrait_slot(p_limit integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  used integer;
  slot_id uuid;
begin
  if current_user_id is null then
    raise exception 'authentication_required';
  end if;

  -- Serialise concurrent requests from the same user so they cannot both slip under the limit.
  perform pg_advisory_xact_lock(hashtext(current_user_id::text));

  select count(*) into used
  from public.portrait_requests
  where user_id = current_user_id
    and created_at > now() - interval '24 hours';

  if used >= greatest(p_limit, 0) then
    raise exception 'portrait_limit_reached';
  end if;

  insert into public.portrait_requests (user_id)
  values (current_user_id)
  returning id into slot_id;

  return slot_id;
end;
$$;

-- Gives the slot back when generation failed for reasons that are not the user's fault.
create or replace function public.refund_portrait_slot(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.portrait_requests
  where id = p_id and user_id = auth.uid();
end;
$$;

revoke all on function public.reserve_portrait_slot(integer) from public, anon;
revoke all on function public.refund_portrait_slot(uuid) from public, anon;
grant execute on function public.reserve_portrait_slot(integer) to authenticated;
grant execute on function public.refund_portrait_slot(uuid) to authenticated;
