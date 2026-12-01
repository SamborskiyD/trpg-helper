export const SYSTEM_IDS = ["mausritter", "kobolds-ate-my-baby", "call-of-cthulhu"] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

export type SystemMeta = {
  id: SystemId;
  name: string;
  tagline: string;
  /** Whether this system's character sheet has a portrait slot at all (web UI and PDF export). */
  hasPortrait: boolean;
};

/** Client-safe description of each supported TRPG system. Add new systems here. */
export const SYSTEMS: Record<SystemId, SystemMeta> = {
  mausritter: {
    id: "mausritter",
    name: "Mausritter",
    tagline: "Tiny heroes, enormous world",
    hasPortrait: true,
  },
  "kobolds-ate-my-baby": {
    id: "kobolds-ate-my-baby",
    name: "Kobolds Ate My Baby!",
    tagline: "Short, terrible lives in The Caves™",
    hasPortrait: false,
  },
  "call-of-cthulhu": {
    id: "call-of-cthulhu",
    name: "Call of Cthulhu",
    tagline: "Investigate. Despair. Repeat.",
    hasPortrait: false,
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
