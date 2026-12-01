-- Call of Cthulhu is a new supported system (see src/features/characters/systems/*);
-- extend the known-system check to allow it.

alter table public.character_sheets
  drop constraint character_sheets_known_system,
  add constraint character_sheets_known_system
    check (system_type in ('mausritter', 'kobolds-ate-my-baby', 'call-of-cthulhu'));
