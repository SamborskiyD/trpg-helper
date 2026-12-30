export const SYSTEM_IDS = ["mausritter", "kobolds-ate-my-baby", "call-of-cthulhu", "witcher"] as const;
export type SystemId = (typeof SYSTEM_IDS)[number];

export type SystemMeta = {
  id: SystemId;
  /** Whether this system's character sheet has a portrait slot at all (web UI and PDF export). */
  hasPortrait: boolean;
};

/**
 * Client-safe description of each supported TRPG system. Add new systems here; their names and
 * taglines are under `systems.<id>` in the message files.
 */
export const SYSTEMS: Record<SystemId, SystemMeta> = {
  mausritter: {
    id: "mausritter",
    hasPortrait: true,
  },
  "kobolds-ate-my-baby": {
    id: "kobolds-ate-my-baby",
    hasPortrait: false,
  },
  "call-of-cthulhu": {
    id: "call-of-cthulhu",
    hasPortrait: false,
  },
  witcher: {
    id: "witcher",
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
