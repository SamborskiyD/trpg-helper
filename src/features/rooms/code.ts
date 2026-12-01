import "server-only";

import { randomInt } from "node:crypto";
import { ROOM_CODE_LENGTH } from "./schemas";

// No 0/O, 1/I: codes get read aloud and typed by hand.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return code;
}
