import * as yup from "yup";
import { SYSTEM_IDS } from "@/features/characters/systems/meta";
import { msg } from "@/i18n/messages";

export const ROOM_NAME_MAX = 60;
export const ROOM_CODE_LENGTH = 6;

export const createRoomSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, msg("errors.roomNameRequired"))
    .max(ROOM_NAME_MAX, msg("errors.roomNameMax"))
    .required(msg("errors.roomNameRequired")),
  system: yup.string().oneOf([...SYSTEM_IDS], msg("errors.pickSystem")).required(msg("errors.pickSystem")),
});

export const roomCodeSchema = yup.object({
  code: yup
    .string()
    .trim()
    .uppercase()
    .matches(/^[A-Z0-9]{6}$/, msg("errors.roomCodeFormat"))
    .required(msg("errors.roomCodeRequired")),
});

export const joinRoomSchema = roomCodeSchema.shape({
  characterId: yup.string().uuid().required(msg("errors.pickCharacter")),
});

export const uuidSchema = yup.string().uuid().required();
