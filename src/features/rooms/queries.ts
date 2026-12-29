import { PORTRAIT_BUCKET } from "@/features/characters/portraits";
import { isSystemId, type SystemId } from "@/features/characters/systems/meta";
import { requireUser } from "@/lib/supabase/authed";
import { uuidSchema } from "./schemas";

export type OwnedRoom = {
  id: string;
  name: string;
  system: SystemId;
  code: string;
  createdAt: string;
  memberCount: number;
};

type OwnedRoomRow = {
  id: string;
  name: string;
  system_type: string;
  code: string;
  created_at: string;
  room_members?: { count: number }[];
};

function toOwnedRoom(row: OwnedRoomRow): OwnedRoom | null {
  if (!isSystemId(row.system_type)) return null;
  return {
    id: row.id,
    name: row.name,
    system: row.system_type,
    code: row.code,
    createdAt: row.created_at,
    memberCount: row.room_members?.[0]?.count ?? 0,
  };
}

const OWNED_COLUMNS = "id, name, system_type, code, created_at, room_members(count)";

/** The signed-in game master's rooms, newest first. */
export async function listOwnedRooms(): Promise<OwnedRoom[]> {
  const { supabase, user } = await requireUser("/rooms");
  const { data, error } = await supabase
    .from("rooms")
    .select(OWNED_COLUMNS)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Could not load rooms");
  return ((data ?? []) as OwnedRoomRow[]).map(toOwnedRoom).filter((r): r is OwnedRoom => r !== null);
}

/** One of the signed-in user's own rooms, or null if it doesn't exist / isn't theirs. */
export async function getOwnedRoom(id: string): Promise<OwnedRoom | null> {
  const { supabase, user } = await requireUser(`/rooms/${id}`);
  if (!(await uuidSchema.isValid(id))) return null;

  const { data, error } = await supabase
    .from("rooms")
    .select(OWNED_COLUMNS)
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load room");
  return data ? toOwnedRoom(data as OwnedRoomRow) : null;
}

export type RosterEntry = {
  userId: string;
  playerName: string;
  characterId: string;
  characterName: string;
  system: SystemId;
  sheet: unknown;
  portraitUrl: string | null;
  joinedAt: string;
};

type RosterRow = {
  user_id: string;
  display_name: string;
  character_id: string;
  character_name: string;
  system_type: string;
  stats_json: unknown;
  avatar_path: string | null;
  joined_at: string;
};

/** Every player in one of the caller's rooms, with their full character sheet. */
export async function getRoomRoster(roomId: string): Promise<RosterEntry[]> {
  const { supabase } = await requireUser(`/rooms/${roomId}`);
  const { data, error } = await supabase.rpc("get_room_roster", { p_room_id: roomId });
  if (error) throw new Error("Could not load the room's players");

  return ((data ?? []) as RosterRow[]).flatMap((row) => {
    if (!isSystemId(row.system_type)) return [];
    return [
      {
        userId: row.user_id,
        playerName: row.display_name,
        characterId: row.character_id,
        characterName: row.character_name,
        system: row.system_type,
        sheet: row.stats_json,
        portraitUrl: row.avatar_path
          ? supabase.storage.from(PORTRAIT_BUCKET).getPublicUrl(row.avatar_path).data.publicUrl
          : null,
        joinedAt: row.joined_at,
      },
    ];
  });
}

export type JoinedRoom = {
  roomId: string;
  roomName: string;
  system: SystemId;
  /** Empty for an unnamed character. */
  characterName: string;
  joinedAt: string;
};

type Embedded<T> = T | T[] | null;
type JoinedRow = {
  room_id: string;
  joined_at: string;
  rooms: Embedded<{ name: string; system_type: string }>;
  character_sheets: Embedded<{ name: string }>;
};

function one<T>(value: Embedded<T>): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

/** Rooms the signed-in user has joined as a player, newest first. */
export async function listJoinedRooms(): Promise<JoinedRoom[]> {
  const { supabase, user } = await requireUser("/rooms");
  const { data, error } = await supabase
    .from("room_members")
    .select("room_id, joined_at, rooms(name, system_type), character_sheets(name)")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });

  if (error) throw new Error("Could not load your rooms");
  return ((data ?? []) as unknown as JoinedRow[]).flatMap((row) => {
    const room = one(row.rooms);
    if (!room || !isSystemId(room.system_type)) return [];
    return [
      {
        roomId: row.room_id,
        roomName: room.name,
        system: room.system_type,
        characterName: one(row.character_sheets)?.name ?? "",
        joinedAt: row.joined_at,
      },
    ];
  });
}
