import type { Locale } from "@/i18n/config";
import { glossaryFor, lookup } from "../game-text";
import { buildMausritterInventory, weaponLabel, type MausritterInventory, type Slot } from "./inventory";
import type { MausritterSheet } from "./types";

export type LocalizedMausritter = { sheet: MausritterSheet; inventory: MausritterInventory };

/**
 * A sheet and its inventory ready to display. The inventory is laid out from the stored English
 * sheet (its rules read item names) and only then are the labels translated.
 */
export function localizeMausritter(sheet: MausritterSheet, locale: Locale): LocalizedMausritter {
  const inventory = buildMausritterInventory(sheet);
  const g = glossaryFor(locale)?.mausritter;
  if (!g) return { sheet, inventory };

  const item = (name: string) => lookup(g.items, name);
  const background = (b: MausritterSheet["background"]) => ({
    name: lookup(g.backgrounds, b.name),
    items: b.items.map(item),
  });
  const weapon = {
    name: lookup(g.weapons, sheet.weapon.name),
    kind: lookup(g.weaponKinds, sheet.weapon.kind),
    damage: lookup(g.damage, sheet.weapon.damage),
  };

  const storedWeapon = weaponLabel(sheet.weapon);
  const label = (text: string) => (text === storedWeapon ? weaponLabel(weapon) : item(text));
  const slot = (s: Slot): Slot => (s ? { ...s, label: label(s.label) } : null);

  return {
    sheet: {
      ...sheet,
      background: background(sheet.background),
      extraBackground: sheet.extraBackground ? background(sheet.extraBackground) : null,
      weapon,
      gear: sheet.gear.map(item),
      birthsign: {
        sign: lookup(g.birthsigns, sheet.birthsign.sign),
        disposition: lookup(g.dispositions, sheet.birthsign.disposition),
      },
      coat: {
        color: lookup(g.coatColors, sheet.coat.color),
        pattern: lookup(g.coatPatterns, sheet.coat.pattern),
      },
      detail: lookup(g.details, sheet.detail),
    },
    inventory: {
      ...inventory,
      paws: [slot(inventory.paws[0]), slot(inventory.paws[1])],
      body: [slot(inventory.body[0]), slot(inventory.body[1])],
      pack: inventory.pack.map(slot),
      overflow: inventory.overflow.map(label),
    },
  };
}
