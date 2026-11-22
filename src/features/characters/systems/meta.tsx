import type { ReactNode } from "react";
import { MausritterLogo } from "./logos/MausritterLogo";

export const SYSTEM_IDS = ["mausritter"] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

export type SystemMeta = {
  id: SystemId;
  name: string;
  tagline: string;
  logo: (size?: number) => ReactNode;
};

/** Client-safe description of each supported TRPG system. Add new systems here. */
export const SYSTEMS: Record<SystemId, SystemMeta> = {
  mausritter: {
    id: "mausritter",
    name: "Mausritter",
    tagline: "Tiny heroes, enormous world",
    logo: (size) => <MausritterLogo size={size} />,
  },
};

export const DEFAULT_SYSTEM: SystemId = "mausritter";

export function isSystemId(value: unknown): value is SystemId {
  return typeof value === "string" && (SYSTEM_IDS as readonly string[]).includes(value);
}

/** Reads a system id from untrusted input (URL params), falling back to the default. */
export function parseSystemId(value: string | string[] | null | undefined): SystemId {
  const single = Array.isArray(value) ? value[0] : value;
  return isSystemId(single) ? single : DEFAULT_SYSTEM;
}
