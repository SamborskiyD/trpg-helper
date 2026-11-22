-- Characters get a first-class name so lists can show and sort by it.
-- `stats_json` now holds the full system-specific character sheet
-- (see src/features/characters/systems/*); `export_json` and `backstory` stay unused for now.

alter table public.character_sheets
  add column name text not null default '';

alter table public.character_sheets
  add constraint character_sheets_name_valid
    check (char_length(name) <= 60 and (name = '' or length(trim(name)) > 0)),
  -- Only known systems may be stored; extend this list when a system is added.
  add constraint character_sheets_known_system
    check (system_type in ('mausritter')),
  -- Defence in depth for direct REST writes that bypass the app's Yup validation.
  add constraint character_sheets_sheet_shape
    check (jsonb_typeof(stats_json) = 'object' and pg_column_size(stats_json) < 8192);

-- Clients may only write the columns the app actually uses.
-- (id and created_at keep their defaults; export_json/backstory are unused.)
revoke insert, update on public.character_sheets from authenticated;
grant insert (user_id, system_type, name, stats_json) on public.character_sheets to authenticated;
grant update (name) on public.character_sheets to authenticated;
