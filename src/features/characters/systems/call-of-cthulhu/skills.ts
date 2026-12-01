/**
 * Skill list from the Call of Cthulhu 7th Edition Investigator Handbook, Chapter 5: Skills
 * (printed pages 97-98). Base chances are the percentage every investigator starts with before
 * occupation/personal interest points are added. A few skills have no flat base (Dodge is half
 * DEX, Own Language equals EDU) and are handled specially in generate.ts instead of listed here.
 */
export type Specialization = { name: string; base: number };

export type SkillDef = {
  name: string;
  base: number;
  /** Specializations some occupations reference as "(any)" — a representative subset where the
   *  book doesn't print an exhaustive list (e.g. Survival, Pilot, Art/Craft, each base matching
   *  the parent skill), or the full set with its own base per specialization where it does
   *  (Fighting, Firearms). */
  specializations?: readonly Specialization[];
};

export const SKILLS: readonly SkillDef[] = [
  { name: "Accounting", base: 5 },
  { name: "Animal Handling", base: 5 },
  { name: "Anthropology", base: 1 },
  { name: "Appraise", base: 5 },
  { name: "Archaeology", base: 1 },
  {
    name: "Art/Craft",
    base: 5,
    specializations: [
      "Acting", "Fine Art", "Forgery", "Photography", "Painting", "Writing", "Carpentry",
    ].map((name) => ({ name, base: 5 })),
  },
  { name: "Charm", base: 15 },
  { name: "Climb", base: 20 },
  { name: "Computer Use", base: 5 },
  { name: "Credit Rating", base: 0 },
  { name: "Cthulhu Mythos", base: 0 },
  { name: "Disguise", base: 5 },
  { name: "Diving", base: 1 },
  { name: "Drive Auto", base: 20 },
  { name: "Electrical Repair", base: 10 },
  { name: "Electronics", base: 1 },
  { name: "Fast Talk", base: 5 },
  {
    name: "Fighting",
    base: 25, // Brawl, the default specialization
    specializations: [
      { name: "Brawl", base: 25 },
      { name: "Axe", base: 15 },
      { name: "Chainsaw", base: 10 },
      { name: "Flail", base: 10 },
      { name: "Garrote", base: 15 },
      { name: "Spear", base: 20 },
      { name: "Sword", base: 20 },
      { name: "Whip", base: 5 },
    ],
  },
  {
    name: "Firearms",
    base: 20, // Handgun, a common default specialization
    specializations: [
      { name: "Handgun", base: 20 },
      { name: "Rifle/Shotgun", base: 25 },
      { name: "Bow", base: 15 },
      { name: "Heavy Weapons", base: 10 },
      { name: "Machine Gun", base: 10 },
      { name: "Submachine Gun", base: 15 },
    ],
  },
  { name: "First Aid", base: 30 },
  { name: "History", base: 5 },
  { name: "Intimidate", base: 15 },
  { name: "Jump", base: 20 },
  { name: "Language (Other)", base: 1 },
  { name: "Law", base: 5 },
  { name: "Library Use", base: 20 },
  { name: "Listen", base: 20 },
  { name: "Locksmith", base: 1 },
  { name: "Mechanical Repair", base: 10 },
  { name: "Medicine", base: 1 },
  { name: "Natural World", base: 10 },
  { name: "Navigate", base: 10 },
  { name: "Occult", base: 5 },
  { name: "Operate Heavy Machinery", base: 1 },
  { name: "Persuade", base: 10 },
  { name: "Pilot", base: 1, specializations: ["Aircraft", "Boat"].map((name) => ({ name, base: 1 })) },
  { name: "Psychoanalysis", base: 1 },
  { name: "Psychology", base: 10 },
  { name: "Ride", base: 5 },
  {
    name: "Science",
    base: 1,
    specializations: [
      "Astronomy", "Biology", "Botany", "Chemistry", "Cryptography", "Engineering",
      "Forensics", "Geology", "Mathematics", "Meteorology", "Pharmacy", "Physics", "Zoology",
    ].map((name) => ({ name, base: 1 })),
  },
  { name: "Sleight of Hand", base: 10 },
  { name: "Spot Hidden", base: 25 },
  { name: "Stealth", base: 20 },
  {
    name: "Survival",
    base: 10,
    specializations: ["Desert", "Sea", "Arctic", "Jungle", "Mountain"].map((name) => ({ name, base: 10 })),
  },
  { name: "Swim", base: 20 },
  { name: "Throw", base: 20 },
  { name: "Track", base: 10 },
];

/** Skills every occupation's "one/two interpersonal skill(s)" wildcard picks from. */
export const INTERPERSONAL_SKILLS = ["Charm", "Fast Talk", "Intimidate", "Persuade"] as const;

export function findSkill(name: string): SkillDef | undefined {
  return SKILLS.find((s) => s.name === name);
}

/** Base chance for a skill name, including a specialized form like "Science (Chemistry)". */
export function baseChanceFor(skillName: string): number {
  const match = /^(.+?) \((.+)\)$/.exec(skillName);
  if (!match) return findSkill(skillName)?.base ?? 0;

  const [, parent, option] = match;
  if (parent === "Language") return 1; // any named language other than your own
  const specialization = findSkill(parent)?.specializations?.find((s) => s.name === option);
  return specialization?.base ?? findSkill(parent)?.base ?? 0;
}
