import * as yup from "yup";
import { SYSTEM_IDS } from "@/features/characters/systems/meta";

export const ROOM_NAME_MAX = 60;
export const ROOM_CODE_LENGTH = 6;

export const createRoomSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, "Give your room a name.")
    .max(ROOM_NAME_MAX, `Name must be ${ROOM_NAME_MAX} characters or fewer.`)
    .required("Give your room a name."),
  system: yup.string().oneOf([...SYSTEM_IDS], "Pick a game system.").required("Pick a game system."),
});

export const roomCodeSchema = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .matches(/^[A-Z0-9]{6}$/, `Room codes are ${ROOM_CODE_LENGTH} letters or digits.`)
    .required("Enter the room code."),
});

export const joinRoomSchema = roomCodeSchema.shape({
  characterId: yup.string().uuid().required("Pick a character."),
});

export const uuidSchema = yup.string().uuid().required();
