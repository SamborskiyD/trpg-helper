/** Witcher signs, novice invocations, rituals and low-danger hexes (rulebook p.110-121). */
import type { Spell } from "./spells";

export const SIGNS: Record<string, Spell> = {
  Aard: {
    cost: "Varies",
    effect: "A wave of force staggers, 10% per STA spent to knock down. Dodge.",
    range: "2 m cone",
    duration: "Instant",
  },
  Igni: {
    cost: "Varies",
    effect: "Fire and sparks: 1d6 per STA spent to the torso, 50% to set on fire. Dodge or block.",
    range: "2 m cone",
    duration: "Instant",
  },
  Quen: {
    cost: "Varies",
    effect: "A shield with 5 HP per STA spent that soaks damage before you do.",
    range: "Self",
    duration: "10 rounds",
  },
  Yrden: {
    cost: "Varies",
    effect: "A circle where others take a penalty to SPD and REF equal to the STA spent; specters become solid.",
    range: "3 m radius",
    duration: "5 rounds",
  },
  Axii: {
    cost: "Varies",
    effect: "Staggers the target until it passes a Stun check at -1, harder for extra STA. Resist Magic.",
    range: "8 m",
    duration: "Until it recovers",
  },
};

export const DRUID_INVOCATIONS: Record<string, Spell> = {
  "Boiling Blood": {
    cost: "3",
    effect: "Enrages an animal or mindless monster against the target. Its WILL x3.",
    range: "8 m",
    duration: "1d10 rounds",
  },
  "Cursed Illness": {
    cost: "Varies",
    effect: "Coughing (2 STA), nausea (4) or a serious disease (6). Resist Magic.",
    range: "8 m",
    duration: "Until an Endurance check",
  },
  "Animal Friend": {
    cost: "1",
    effect: "+3 Wilderness Survival with animals, or calms one. Its WILL x3.",
    range: "Self or 5 m",
    duration: "1d6 hours",
  },
  "Nature's Gift": {
    cost: "Varies",
    effect: "Grows edible plants to feed one person per STA spent for a day.",
    range: "2 m",
    duration: "Instant",
  },
  "Nature's Sight": {
    cost: "2",
    effect: "See creatures not of this plane within 50 m, even through obstacles.",
    range: "Self",
    duration: "Active (1 STA)",
  },
  "Sign of Concealment": {
    cost: "2",
    effect: "Hides a 3 m area with leaves and branches: +5 Stealth while you stay still.",
    range: "Self",
    duration: "Until dispelled",
  },
};

export const PREACHER_INVOCATIONS: Record<string, Spell> = {
  "Blessing of Fortune": {
    cost: "1",
    effect: "Gives Luck points: half of what you rolled over DC 12 (max 5).",
    range: "10 m",
    duration: "Until spent",
  },
  "Blessing of Love": { cost: "2", effect: "+3 Charisma and Seduction for you.", range: "5 m", duration: "1d10 rounds" },
  "Holy Light": {
    cost: "1",
    effect: "Lights the area like a torch, without heat.",
    range: "Self",
    duration: "3d10 rounds",
  },
  "Vault of Knowledge": {
    cost: "3",
    effect: "Relive any memory or recall any knowledge you once had.",
    range: "Self",
    duration: "Instant",
  },
  "Cleansing Waters": {
    cost: "1",
    effect: "Sobers the target and cancels intoxication. Resist Magic.",
    range: "5 m",
    duration: "Instant",
  },
  "Web of Lies": {
    cost: "3",
    effect: "The target doubts everything, even memories, and is staggered. Resist Magic.",
    range: "8 m",
    duration: "Until 1d10 rolls under INT",
  },
};

export type Ritual = {
  cost: string;
  effect: string;
  time: string;
  dc: string;
  duration: string;
  ingredients: { name: string; quantity: number }[];
};

const of = (name: string, quantity = 1) => ({ name, quantity });

export const RITUALS: Record<string, Ritual> = {
  "Ritual of Cleansing": {
    cost: "3",
    effect: "Purges one body of poisons and diseases (not the Catriona plague).",
    time: "5 rounds",
    dc: "12-18",
    duration: "Instant",
    ingredients: [of("Balisse leaves"), of("Crow's eye"), of("Chalk", 2), of("Mistletoe", 2), of("Strong alcohol")],
  },
  Hydromancy: {
    cost: "5",
    effect: "Shows on water an event of the past two days.",
    time: "5 rounds",
    dc: "15 (18)",
    duration: "Active (2 STA)",
    ingredients: [of("Bowl of water"), of("Moon dust"), of("Fifth essence", 2), of("White myrtle petals", 2), of("Pearl", 2), of("Berbercane fruit")],
  },
  "Magic Message": {
    cost: "3",
    effect: "Records up to 5 minutes of speech in a gem or glass for someone else to play.",
    time: "5 rounds",
    dc: "12",
    duration: "Permanent",
    ingredients: [of("Fifth essence"), of("Glass"), of("Quicksilver solution")],
  },
  Pyromancy: {
    cost: "5",
    effect: "Shows in flames an event happening now.",
    time: "5 rounds",
    dc: "15",
    duration: "Active (5 STA)",
    ingredients: [of("Small fire"), of("Fifth essence", 2), of("Ashes", 2), of("Calcium equum", 5), of("Crow's eye", 2), of("Wax", 2)],
  },
  "Ritual of Life": {
    cost: "5",
    effect: "A circle that restores 3 HP a turn to the one inside, for 10 rounds.",
    time: "5 rounds",
    dc: "15",
    duration: "One use",
    ingredients: [of("Chalk", 2), of("Ashes", 2), of("Wax", 2), of("Mandrake root", 2)],
  },
  "Ritual of Magic": {
    cost: "3",
    effect: "A circle that adds half your Ritual Crafting to a caster's Vigor for 5 hours.",
    time: "5 rounds",
    dc: "15",
    duration: "One use",
    ingredients: [of("Chalk", 2), of("Glass", 2), of("Sulphur", 2), of("Smoke dust")],
  },
  "Spell Jar": {
    cost: "5",
    effect: "Seals a whirlwind in a clay jar that casts a random spell when broken.",
    time: "5 rounds",
    dc: "15",
    duration: "1d6 days",
    ingredients: [of("River clay", 5), of("Fifth essence"), of("Thread", 2), of("Chalk"), of("Wax"), of("Han fibre", 2), of("Smoke dust")],
  },
  "Spirit Seance": {
    cost: "5",
    effect: "Calls the spirit of a dead person, with their memories, near their grave.",
    time: "5 rounds",
    dc: "12",
    duration: "Permanent",
    ingredients: [of("Blood of the dead or a relative"), of("Mandrake root"), of("Sewant mushrooms", 2), of("Wolfsbane", 2), of("Sulphur", 2)],
  },
  Telecommunication: {
    cost: "3",
    effect: "Speak over great distances with someone who also performs the ritual.",
    time: "5 rounds",
    dc: "None",
    duration: "1 hour",
    ingredients: [of("Telecommunicator")],
  },
};

export const LOW_DANGER_HEXES: Record<string, { cost: string; effect: string; lifting: string }> = {
  "Hex of Shadows": {
    cost: "4",
    effect: "Whispers and shapes at the edge of sight force pointless Awareness checks.",
    lifting: "Pour ink into clean water under a half moon and sprinkle it around yourself with a white myrtle twig, holding your breath.",
  },
  "Eternal Itch": {
    cost: "4",
    effect: "Itching rash: -1 to all actions and -5 Seduction when undressing.",
    lifting: "Burn scleroderma and dog parsley and sprinkle the ash on the rash while speaking the words.",
  },
};
