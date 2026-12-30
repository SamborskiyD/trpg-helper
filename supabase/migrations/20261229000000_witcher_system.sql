-- The Witcher is a new supported system (see src/features/characters/systems/*).

alter table public.character_sheets
  -- Extend the known-system check to allow it.
  drop constraint character_sheets_known_system,
  add constraint character_sheets_known_system
    check (system_type in ('mausritter', 'kobolds-ate-my-baby', 'call-of-cthulhu', 'witcher')),
  -- A witcher's long life makes by far the largest sheets (about 12 KB), past the old 8 KB limit.
  drop constraint character_sheets_sheet_shape,
  add constraint character_sheets_sheet_shape
    check (jsonb_typeof(stats_json) = 'object' and pg_column_size(stats_json) < 32768);
