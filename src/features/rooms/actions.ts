"use server";

import { redirect } from "next/navigation";
import { isSystemId, type SystemId } from "@/features/characters/systems/meta";
import { summarizeSheet } from "@/features/characters/systems/summary";
import { requireUser } from "@/lib/supabase/authed";
import { validateInput, type ActionResult } from "@/lib/validation";
import { generateRoomCode } from "./code";
import { createRoomSchema, joinRoomSchema, roomCodeSchema, uuidSchema } from "./schemas";

export type CreateRoomResult = ActionResult & { id?: string };

/** Creates a room owned by the signed-in game master, with a fresh join code. */
export async function createRoom(input: unknown): Promise<CreateRoomResult> {
  const { supabase, user } = await requireUser("/rooms");

  const parsed = await validateInput(createRoomSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };
  const { name, system } = parsed.values;

  // A code collision (unique violation) is vanishingly rare; just roll another.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase
      .from("rooms")
      .insert({ owner_id: user.id, system_type: system, name, code: generateRoomCode() })
      .select("id")
      .single();
    if (data) return { ok: true, id: data.id };
    if (error?.code !== "23505") break;
  }
  return { ok: false, message: "We couldn't create the room. Please try again." };
}

/** Redirects to the game master page on success; returns a failure result otherwise. */
export async function deleteRoom(id: unknown): Promise<ActionResult | void> {
  const { supabase, user } = await requireUser("/rooms");
  if (!(await uuidSchema.isValid(id))) redirect("/rooms");

  const { error } = await supabase.from("rooms").delete().eq("id", id as string).eq("owner_id", user.id);
  if (error) return { ok: false, message: "We couldn't delete this room. Please try again." };
  redirect("/rooms");
}

export type FindRoomResult =
  | { ok: true; room: { name: string; system: SystemId }; characters: { id: string; label: string }[] }
  | { ok: false; message?: string; fieldErrors?: Record<string, string> };

/** Looks a code up and returns the room plus the caller's characters that could join it. */
export async function findRoom(input: unknown): Promise<FindRoomResult> {
  const { supabase, user } = await requireUser("/rooms");

  const parsed = await validateInput(roomCodeSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { data, error } = await supabase.rpc("peek_room", { p_code: parsed.values.code });
  if (error) return { ok: false, message: "We couldn't look up that room. Please try again." };

  const room = (data as { id: string; name: string; system_type: string }[] | null)?.[0];
  if (!room || !isSystemId(room.system_type)) {
    return { ok: false, fieldErrors: { code: "No room found with that code." } };
  }
  const system = room.system_type;

  const { data: rows, error: charactersError } = await supabase
    .from("character_sheets")
    .select("id, name, stats_json")
    .eq("user_id", user.id)
    .eq("system_type", system)
    .order("created_at", { ascending: false });
  if (charactersError) return { ok: false, message: "We couldn't load your characters. Please try again." };

  const characters = (rows ?? []).map((row) => {
    const subtitle = summarizeSheet(system, row.stats_json)?.subtitle;
    return { id: row.id as string, label: [row.name || "Unnamed", subtitle].filter(Boolean).join(" — ") };
  });

  return { ok: true, room: { name: room.name, system }, characters };
}

const JOIN_ERRORS: Record<string, string> = {
  room_not_found: "No room found with that code.",
  own_room: "You can't join a room you run.",
  character_not_found: "That character wasn't found.",
  character_system_mismatch: "That character doesn't belong to this room's game system.",
};

export type JoinRoomResult = ActionResult & { roomName?: string };

/** Joins a room with one of the caller's characters (joining again swaps the character). */
export async function joinRoom(input: unknown): Promise<JoinRoomResult> {
  const { supabase } = await requireUser("/rooms");

  const parsed = await validateInput(joinRoomSchema, input);
  if ("fieldErrors" in parsed) return { ok: false, fieldErrors: parsed.fieldErrors };

  const { error } = await supabase.rpc("join_room", {
    p_code: parsed.values.code,
    p_character_id: parsed.values.characterId,
  });
  if (error) {
    const known = Object.keys(JOIN_ERRORS).find((key) => error.message.includes(key));
    return { ok: false, message: known ? JOIN_ERRORS[known] : "We couldn't join this room. Please try again." };
  }
  return { ok: true };
}

/** A player leaves a room they joined. */
export async function leaveRoom(roomId: unknown): Promise<ActionResult> {
  const { supabase, user } = await requireUser("/rooms");
  if (!(await uuidSchema.isValid(roomId))) return { ok: false, message: "Room not found." };

  const { error } = await supabase
    .from("room_members")
    .delete()
    .eq("room_id", roomId as string)
    .eq("user_id", user.id);
  if (error) return { ok: false, message: "We couldn't leave this room. Please try again." };
  return { ok: true };
}

/** The game master removes a player from their own room (enforced by row-level security). */
export async function removeMember(roomId: unknown, userId: unknown): Promise<ActionResult> {
  const { supabase } = await requireUser("/rooms");
  if (!(await uuidSchema.isValid(roomId)) || !(await uuidSchema.isValid(userId))) {
    return { ok: false, message: "Player not found." };
  }

  const { data, error } = await supabase
    .from("room_members")
    .delete()
    .eq("room_id", roomId as string)
    .eq("user_id", userId as string)
    .select("user_id");
  if (error || !data?.length) return { ok: false, message: "We couldn't remove this player. Please try again." };
  return { ok: true };
}
