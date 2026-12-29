import type { MausritterSheet } from "./types";

/** One occupied inventory slot. `continued` marks the second half of a two-slot item. */
export type SlotItem = { label: string; continued?: boolean };
export type Slot = SlotItem | null;

export type MausritterInventory = {
  paws: [Slot, Slot]; // [main paw, off paw]
  body: [Slot, Slot];
  pack: Slot[]; // six slots
  /** Items that did not fit (the mouse would be encumbered). */
  overflow: string[];
  /** Hirelings come with backgrounds but do not use inventory slots. */
  hirelings: string[];
};

const PACK_SLOTS = 6;

const isHireling = (item: string) => item.startsWith("Hireling: ");
const isHeavyArmour = (item: string) => item.includes("(Heavy armour)"); // worn in two body slots
const isLightArmour = (item: string) => item.includes("(Light armour)"); // off paw + one body slot
const isAmmo = (item: string) => /^(Arrows, quiver|Stones, pouch)$/.test(item); // carried in a body slot
const isOneHanded = (item: string) => /\((Light|Medium), /.test(item);

type Mutable = {
  paws: Slot[];
  body: Slot[];
  pack: Slot[];
  overflow: string[];
};

const freeIndex = (slots: Slot[]) => slots.findIndex((slot) => slot === null);

function toPack(state: Mutable, label: string) {
  const i = freeIndex(state.pack);
  if (i === -1) state.overflow.push(label);
  else state.pack[i] = { label };
}

/** How the chosen weapon reads in an inventory slot. */
export function weaponLabel(weapon: MausritterSheet["weapon"]): string {
  return `${weapon.name} (${weapon.kind.toLowerCase()}, ${weapon.damage})`;
}

/**
 * Lays a character's gear out in the sheet's slots, following the SRD:
 * weapons are carried in the paws (two-handed ones use both), armour is worn
 * (light: off paw + a body slot, heavy: both body slots), ammunition goes in a
 * body slot, and everything else — torches, rations, tools, spell tablets —
 * goes in the six pack slots.
 */
export function buildMausritterInventory(sheet: MausritterSheet): MausritterInventory {
  const state: Mutable = {
    paws: [null, null],
    body: [null, null],
    pack: Array.from({ length: PACK_SLOTS }, () => null),
    overflow: [],
  };

  const weapon = weaponLabel(sheet.weapon);
  const twoHandedWeapon = sheet.weapon.kind === "Heavy" || sheet.weapon.kind === "Heavy ranged";
  const backgroundItems = [
    ...sheet.background.items,
    ...(sheet.extraBackground?.items ?? []),
  ];
  const hirelings = backgroundItems.filter(isHireling).map((h) => h.replace("Hireling: ", ""));

  // 1. The chosen weapon always gets the paws.
  if (twoHandedWeapon) {
    state.paws[0] = { label: weapon };
    state.paws[1] = { label: weapon, continued: true };
  } else {
    state.paws[0] = { label: weapon };
  }

  // 2. Everything else, in order of how constrained its slot is.
  const rest = [...sheet.gear, ...backgroundItems.filter((item) => !isHireling(item))];
  const ordered = [
    ...rest.filter(isHeavyArmour),
    ...rest.filter(isLightArmour),
    ...rest.filter(isAmmo),
    ...rest.filter(
      (i) => !isHeavyArmour(i) && !isLightArmour(i) && !isAmmo(i),
    ),
  ];

  for (const item of ordered) {
    if (isHeavyArmour(item) && state.body[0] === null && state.body[1] === null) {
      state.body[0] = { label: item };
      state.body[1] = { label: item, continued: true };
    } else if (isLightArmour(item) && state.paws[1] === null && freeIndex(state.body) !== -1) {
      state.paws[1] = { label: item };
      state.body[freeIndex(state.body)] = { label: item, continued: true };
    } else if (isAmmo(item) && freeIndex(state.body) !== -1) {
      state.body[freeIndex(state.body)] = { label: item };
    } else if (isOneHanded(item) && state.paws[1] === null) {
      state.paws[1] = { label: item }; // spare one-handed weapon in the off paw
    } else {
      toPack(state, item);
    }
  }

  return {
    paws: [state.paws[0], state.paws[1]],
    body: [state.body[0], state.body[1]],
    pack: state.pack,
    overflow: state.overflow,
    hirelings,
  };
}
