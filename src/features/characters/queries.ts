import { requireUser } from "@/lib/supabase/authed";
import { PORTRAIT_BUCKET } from "./portraits";
import { isSystemId, type SystemId } from "./systems/meta";

export type CharacterRecord = {
  id: string;
  system: SystemId;
  name: string;
  createdAt: string;
  sheet: unknown;
  /** Public URL of the AI portrait, if one has been generated. */
  portraitUrl: string | null;
};

type Row = {
  id: string;
  system_type: string;
  name: string;
  stats_json: unknown;
  created_at: string;
  avatar_path: string | null;
};

type PortraitUrl = (path: string) => string;

function toRecord(row: Row, portraitUrl: PortraitUrl): CharacterRecord | null {
  if (!isSystemId(row.system_type)) return null;
  return {
    id: row.id,
    system: row.system_type,
    name: row.name,
    createdAt: row.created_at,
    sheet: row.stats_json,
    portraitUrl: row.avatar_path ? portraitUrl(row.avatar_path) : null,
  };
}

const COLUMNS = "id, system_type, name, stats_json, created_at, avatar_path";

/** The signed-in user's characters for one system, newest first. */
export async function listCharacters(system: SystemId): Promise<CharacterRecord[]> {
  const { supabase, user } = await requireUser("/");
  const portraitUrl: PortraitUrl = (path) =>
    supabase.storage.from(PORTRAIT_BUCKET).getPublicUrl(path).data.publicUrl;

  const { data, error } = await supabase
    .from("character_sheets")
    .select(COLUMNS)
    .eq("user_id", user.id)
    .eq("system_type", system)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load characters");
  return (data ?? [])
    .map((row) => toRecord(row, portraitUrl))
    .filter((r): r is CharacterRecord => r !== null);
}

/** One of the signed-in user's characters, or null if it doesn't exist / isn't theirs. */
export async function getCharacter(id: string): Promise<CharacterRecord | null> {
  const { supabase, user } = await requireUser(`/characters/${id}`);
  const portraitUrl: PortraitUrl = (path) =>
    supabase.storage.from(PORTRAIT_BUCKET).getPublicUrl(path).data.publicUrl;

  const { data, error } = await supabase
    .from("character_sheets")
    .select(COLUMNS)
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load character");
  return data ? toRecord(data, portraitUrl) : null;
}

/** How many of its AI portraits a character has used. Never breaks the page: falls back to 0. */
export async function getPortraitUsage(characterId: string): Promise<number> {
  const { supabase } = await requireUser(`/characters/${characterId}`);
  const { data, error } = await supabase.rpc("count_character_portraits", {
    p_character_id: characterId,
  });
  if (error || typeof data !== "number") {
    console.error("Could not read portrait usage", error?.code ?? "");
    return 0;
  }
  return data;
}
