create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  generation_limit integer not null default 10 check (generation_limit >= 0),
  generations_used integer not null default 0 check (generations_used >= 0),
  created_at timestamptz not null default now()
);

create table public.character_sheets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  system_type text not null check (length(trim(system_type)) > 0),
  stats_json jsonb not null,
  backstory text,
  export_json jsonb,
  created_at timestamptz not null default now()
);

create index character_sheets_user_created_idx
  on public.character_sheets (user_id, created_at desc);

alter table public.users enable row level security;
alter table public.character_sheets enable row level security;

create policy "users_select_own"
  on public.users for select to authenticated
  using (id = (select auth.uid()));

create policy "users_update_own_profile"
  on public.users for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "sheets_select_own"
  on public.character_sheets for select to authenticated
  using (user_id = (select auth.uid()));

create policy "sheets_insert_own"
  on public.character_sheets for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "sheets_update_own"
  on public.character_sheets for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "sheets_delete_own"
  on public.character_sheets for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.users from anon, authenticated;
grant select on public.users to authenticated;
grant update (display_name) on public.users to authenticated;

revoke all on public.character_sheets from anon, authenticated;
grant select, insert, update, delete on public.character_sheets to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.create_character_sheet(
  p_system_type text,
  p_stats_json jsonb,
  p_export_json jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  new_used integer;
  new_sheet_id uuid;
begin
  if current_user_id is null then
    raise exception 'authentication_required';
  end if;

  if p_system_type is null or length(trim(p_system_type)) = 0 then
    raise exception 'system_type_required';
  end if;

  if p_stats_json is null or p_export_json is null then
    raise exception 'character_data_required';
  end if;

  update public.users
  set generations_used = generations_used + 1
  where id = current_user_id
    and generations_used < generation_limit
  returning generations_used into new_used;

  if not found then
    raise exception 'generation_limit_reached';
  end if;

  insert into public.character_sheets (
    user_id,
    system_type,
    stats_json,
    export_json
  )
  values (
    current_user_id,
    p_system_type,
    p_stats_json,
    p_export_json
  )
  returning id into new_sheet_id;

  return new_sheet_id;
end;
$$;

revoke all on function public.create_character_sheet(text, jsonb, jsonb)
  from public, anon;
grant execute on function public.create_character_sheet(text, jsonb, jsonb)
  to authenticated;
