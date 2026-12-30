/** Novice mage spells (rulebook p.101-104). Effects are condensed; see the book for full rules. */

export type Spell = { cost: string; effect: string; range: string; duration: string };

const spell = (cost: number | "Varies", effect: string, range: string, duration: string): Spell => ({
  cost: String(cost),
  effect,
  range,
  duration,
});

export const MAGE_SPELLS: Record<string, Spell> = {
  // Mixed elements
  "Afan's Mirror": spell(3, "1d10 illusory copies of you that you control.", "10 m", "Active (2 STA)"),
  "Blinding Dust": spell(3, "A handful of magic dust blinds the target. Dodge or block.", "4 m", "1d10 rounds"),
  Dispel: spell("Varies", "Ends a spell, ritual or hex in range, or blocks a magic attack. Costs half the STA of the effect.", "10 m", "Instant"),
  Glamour: spell(5, "You look stunning: +3 Seduction, Charisma and Leadership.", "Self", "1d6 hours"),
  "Magic Compass": spell(3, "Points to a place you have been, or north.", "Self", "1d6 hours"),
  "Control Emotions": spell(3, "The target feels hatred, love, despair or euphoria. Resist Magic.", "5 m", "1d10 rounds"),
  "Summon Staff": spell(2, "Sends your staff to a place you were today, or calls it back.", "Unlimited", "Instant"),
  Telepathy: spell(2, "Silent speech with one target, across any language.", "10 m", "Active (1 STA)"),
  // Earth
  "Cenlly Graig": spell(3, "Hurls sharp stones: 1d6 per point over the defence (max 10). Dodge or block.", "5 m", "Instant"),
  "Codi Bywyd": spell(2, "Grows a small adult plant from a seed in one turn.", "4 m", "Instant"),
  "Diagnostic Spell": spell(3, "Shows the target's HP, critical wounds, poisons and diseases.", "5 m", "Instant"),
  "Stone Spike": spell(5, "A stalagmite strikes for 5d6 and stays until it takes 20 damage. Dodge or block.", "6 m", "Instant"),
  "Korath's Breath": spell(2, "A burst of scorching sand blinds foes for 1d6 rounds. Dodge or block.", "3 m cone", "Instant"),
  "Luthien's Quill": spell(2, "Writes or draws on any hard surface, never on living beings.", "1 m", "Instant"),
  "Magic Healing": spell(5, "Restores 3 HP per turn, or treats a critical wound.", "2 m", "1d10 rounds"),
  "Talfryn's Prison": spell(3, "Roots bind the target until they take 15 damage or slip free. Dodge.", "10 m", "Until destroyed"),
  // Air
  Adenydd: spell(4, "Glide instead of falling and take no fall damage.", "Self", "Active (2 STA)"),
  "Air Bubble": spell(3, "A 1 m bubble of fresh air underwater or in foul air.", "12 m", "2d10 rounds"),
  "Bronwyn's Gust": spell(2, "Throws the target back and deals 1d6, plus ramming damage. Dodge.", "2 m", "Instant"),
  "Freshen Air": spell(2, "Clears smoke, poison and pollution from the air around you.", "4 m radius", "Active (2 STA)"),
  "Urien's Shelter": spell(3, "Cancels the effects of bad weather around you.", "8 m radius", "1d6 hours"),
  "Static Storm": spell(5, "Anyone with metal armour or weapons takes 2 damage a round.", "5 m radius", "2d6 rounds"),
  Telekinesis: spell(3, "Lifts and moves an object, up to 5 kg per point of Spell Casting.", "5 m", "Active (2 STA)"),
  Zephyr: spell(5, "A gust pushes everyone within 2 m back 6 m and deals 1d6.", "2 m radius", "Instant"),
  // Fire
  Aenye: spell(5, "A gout of flame: 4d6 with a 75% chance to set on fire. Dodge or block.", "12 m", "Instant"),
  "Aine Verseos": spell(1, "A zone of bright light around you.", "4 m radius", "Active (2 STA)"),
  "Brand of Fire": spell(4, "Brands a symbol into bare skin: 1d6 and a lifelong scar.", "8 m", "Instant"),
  "Cadfan's Grasp": spell(4, "Heats metal: drop it or take 2d6. A heated weapon deals +2d6.", "8 m", "1d6 rounds"),
  "Magic Flare": spell(2, "A blinding flash, seen for 10 km. Resist Magic or be blinded 1d6 rounds.", "8 m radius", "Instant"),
  "Control Fire": spell(3, "Spreads, shrinks or feeds a burning flame.", "10 m", "Active (2 STA)"),
  "Tanio Ilchar": spell(3, "A 2x2 m burst of flame that always sets on fire. Dodge.", "8 m", "Instant"),
  "Wave of Fire": spell(4, "A cone of fire: 2d6 with a 50% chance to set on fire. Dodge or block.", "3 m cone", "Instant"),
  // Water
  "Carys' Hail": spell(3, "Ice shards: 1d6 per point over the defence (max 5), 25% to freeze. Dodge or block.", "5 m", "Instant"),
  "Control Water": spell(5, "Changes the speed and direction of a current.", "10 m", "Active (2 STA)"),
  "Sedna's Curse": spell(5, "A 4 m whirlpool; those within 5 m must swim or go under.", "12 m", "Active (2 STA)"),
  "Dormyn's Fog": spell(3, "Thick fog: -3 Awareness and sight reduced to 4 m.", "10 m radius", "Active (2 STA)"),
  Downpour: spell(2, "Heavy rain puts out open flames.", "8 m radius", "Active (2 STA)"),
  "Black Ice": spell(2, "Ices a 2x2 m square; crossing it needs Athletics or you fall.", "10 m", "2d10 rounds"),
  "Puro Dwr": spell(2, "Purifies one cubic metre of water of poison and disease.", "4 m", "1d10 rounds"),
  Rhewi: spell(2, "Encases the target in ice: it counts as frozen. Dodge.", "8 m", "1d10 rounds"),
};
