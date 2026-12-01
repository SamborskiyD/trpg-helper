/**
 * Occupations from the Call of Cthulhu 7th Edition Investigator Handbook, Chapter 4: Occupations
 * (printed pages 68-93). Each occupation ties its skill-point formula, Credit Rating range, and a
 * cluster of (up to) eight skills — some fixed, some a wildcard the player would normally choose.
 *
 * Skill lists below are written as compact tokens (see parseSlot) rather than the book's full
 * sentences, to keep ~114 occupations' worth of data readable and less error-prone to transcribe:
 *   "Skill Name"              -> that exact skill
 *   "Interp" / "Interp2"      -> one/two interpersonal skills (Charm, Fast Talk, Intimidate, Persuade)
 *   "Any" / "Any2" / "Any3"…  -> that many wildcard skills, player's choice (never Cthulhu Mythos)
 *   "Fighting" / "Firearms" / "Pilot" / "Art/Craft" / "Science" / "Survival" (bare)
 *                              -> one specialization of that skill, player's choice
 *   "Science:any2"            -> that many specializations of that skill, player's choice
 *   "Science:Chemistry"       -> that exact specialization
 *   "A|B" / "A|B|C"           -> exactly one of these (already-resolved) skill names
 *   "2of(A,B,C)"              -> exactly two distinct of these (already-resolved) skill names
 */

export type CharKey = "str" | "con" | "siz" | "dex" | "app" | "int" | "pow" | "edu";

/** One characteristic × multiplier, e.g. "EDU × 4". */
export type FormulaPart = { char: CharKey; mult: number };

/** A formula is a sum of fixed parts, plus optional choice-parts where the player picks one option. */
export type OccupationFormula = {
  fixed: readonly FormulaPart[];
  /** e.g. "(STR × 2 or DEX × 2)" — pick exactly one option from each of these groups. */
  choices?: readonly FormulaPart[][];
};

/** One of an occupation's (up to) eight skill slots. */
export type SkillSlot =
  | { kind: "fixed"; skill: string }
  | { kind: "interpersonal"; count: number }
  | { kind: "any"; count: number }
  | { kind: "specialization"; skill: string; option: string }
  | { kind: "specializationChoice"; skill: string; count: number }
  | { kind: "orChoice"; options: readonly string[] }
  | { kind: "chooseN"; count: number; options: readonly string[] };

export type Occupation = {
  name: string;
  tags?: readonly ("Lovecraftian" | "Classic" | "Modern")[];
  formula: OccupationFormula;
  creditRating: readonly [number, number];
  skills: readonly SkillSlot[];
};

const CHAR_CODES: Record<string, CharKey> = {
  STR: "str", CON: "con", SIZ: "siz", DEX: "dex", APP: "app", INT: "int", POW: "pow", EDU: "edu",
};

function parsePart(term: string): FormulaPart {
  const [char, mult] = term.split("×").map((s) => s.trim());
  return { char: CHAR_CODES[char], mult: Number(mult) };
}

/** Parses "EDU×4" / "EDU×2+STR×2" / "EDU×2+(STR×2|DEX×2)" / "EDU×2+(APP×2|DEX×2|STR×2)". */
function f(spec: string): OccupationFormula {
  const fixed: FormulaPart[] = [];
  const choices: FormulaPart[][] = [];
  for (const term of spec.split("+").map((t) => t.trim())) {
    if (term.startsWith("(") && term.endsWith(")")) {
      choices.push(term.slice(1, -1).split("|").map((t) => parsePart(t.trim())));
    } else {
      fixed.push(parsePart(term));
    }
  }
  return { fixed, choices: choices.length ? choices : undefined };
}

const SKILL_ALIASES: Record<string, string> = {
  "Own Language": "Language (Own)",
  "Other Language": "Language (Other)",
};

const BARE_SPECIALIZATION_SKILLS = new Set(["Fighting", "Firearms", "Pilot", "Art/Craft", "Science", "Survival"]);

function parseSlot(token: string): SkillSlot {
  if (token === "Interp") return { kind: "interpersonal", count: 1 };
  if (token === "Interp2") return { kind: "interpersonal", count: 2 };

  const any = /^Any(\d*)$/.exec(token);
  if (any) return { kind: "any", count: any[1] ? Number(any[1]) : 1 };

  const chooseN = /^(\d+)of\((.+)\)$/.exec(token);
  if (chooseN) return { kind: "chooseN", count: Number(chooseN[1]), options: chooseN[2].split(",").map((s) => s.trim()) };

  if (token.includes("|")) return { kind: "orChoice", options: token.split("|").map((s) => s.trim()) };

  if (BARE_SPECIALIZATION_SKILLS.has(token)) return { kind: "specializationChoice", skill: token, count: 1 };

  const specAny = /^(.+):any(\d*)$/.exec(token);
  if (specAny) return { kind: "specializationChoice", skill: specAny[1], count: specAny[2] ? Number(specAny[2]) : 1 };

  const spec = /^(.+):(.+)$/.exec(token);
  if (spec) return { kind: "specialization", skill: spec[1], option: spec[2] };

  return { kind: "fixed", skill: SKILL_ALIASES[token] ?? token };
}

function s(...tokens: string[]): SkillSlot[] {
  return tokens.map(parseSlot);
}

function occ(
  name: string,
  formula: string,
  creditRating: [number, number],
  skills: SkillSlot[],
  tags?: Occupation["tags"],
): Occupation {
  return { name, formula: f(formula), creditRating, skills, tags };
}

export const OCCUPATIONS: readonly Occupation[] = [
  occ("Accountant", "EDU×4", [30, 70], s("Accounting", "Law", "Library Use", "Listen", "Persuade", "Spot Hidden", "Any2")),
  occ("Acrobat", "EDU×2+DEX×2", [9, 20], s("Climb", "Dodge", "Jump", "Throw", "Spot Hidden", "Swim", "Any2")),
  occ("Stage Actor", "EDU×2+APP×2", [9, 40], s("Art/Craft:Acting", "Disguise", "Fighting", "History", "Interp2", "Psychology", "Any")),
  occ("Film Star", "EDU×2+APP×2", [20, 90], s("Art/Craft:Acting", "Disguise", "Drive Auto", "Interp2", "Psychology", "Any2")),
  occ("Agency Detective", "EDU×2+(STR×2|DEX×2)", [20, 45], s("Interp", "Fighting:Brawl", "Firearms", "Law", "Library Use", "Psychology", "Stealth", "Track")),
  occ("Alienist", "EDU×4", [10, 60], s("Law", "Listen", "Medicine", "Other Language", "Psychoanalysis", "Psychology", "Science:Biology", "Science:Chemistry"), ["Classic"]),
  occ("Animal Trainer", "EDU×2+(APP×2|POW×2)", [10, 40], s("Animal Handling", "Jump", "Listen", "Natural World", "Science:Zoology", "Stealth", "Track", "Any")),
  occ("Antiquarian", "EDU×4", [30, 70], s("Appraise", "Art/Craft", "History", "Library Use", "Other Language", "Interp", "Spot Hidden", "Any"), ["Lovecraftian"]),
  occ("Antique Dealer", "EDU×4", [30, 50], s("Accounting", "Appraise", "Drive Auto", "Interp2", "History", "Library Use", "Navigate")),
  occ("Archaeologist", "EDU×4", [10, 40], s("Appraise", "Archaeology", "History", "Other Language", "Library Use", "Spot Hidden", "Mechanical Repair", "Navigate|Science"), ["Lovecraftian"]),
  occ("Architect", "EDU×4", [30, 70], s("Accounting", "Art/Craft:Technical Drawing", "Law", "Own Language", "Computer Use|Library Use", "Persuade", "Psychology", "Science:Mathematics")),
  occ("Artist", "EDU×2+(DEX×2|POW×2)", [9, 50], s("Art/Craft", "History|Natural World", "Interp", "Other Language", "Psychology", "Spot Hidden", "Any2")),
  occ("Asylum Attendant", "EDU×2+(STR×2|DEX×2)", [8, 20], s("Dodge", "Fighting:Brawl", "First Aid", "Interp2", "Listen", "Psychology", "Stealth")),
  occ("Athlete", "EDU×2+(DEX×2|STR×2)", [9, 70], s("Climb", "Jump", "Fighting:Brawl", "Ride", "Interp", "Swim", "Throw", "Any")),
  occ("Author", "EDU×4", [9, 30], s("Art/Craft", "History", "Library Use", "Natural World|Occult", "Other Language", "Own Language", "Psychology", "Any"), ["Lovecraftian"]),
  occ("Bartender", "EDU×2+APP×2", [8, 25], s("Accounting", "Interp2", "Fighting:Brawl", "Listen", "Psychology", "Spot Hidden", "Any")),
  occ("Big Game Hunter", "EDU×2+(DEX×2|STR×2)", [20, 50], s("Firearms", "Listen|Spot Hidden", "Natural World", "Navigate", "Other Language|Survival", "Science (Biology)|Science (Botany)|Science (Zoology)", "Stealth", "Track")),
  occ("Book Dealer", "EDU×4", [20, 40], s("Accounting", "Appraise", "Drive Auto", "History", "Library Use", "Own Language", "Other Language", "Interp")),
  occ("Bounty Hunter", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Drive Auto", "Electronics|Electrical Repair", "Fighting|Firearms", "Interp", "Law", "Psychology", "Track", "Stealth")),
  occ("Boxer/Wrestler", "EDU×2+STR×2", [9, 60], s("Dodge", "Fighting:Brawl", "Intimidate", "Jump", "Psychology", "Spot Hidden", "Any2")),
  occ("Butler/Valet/Maid", "EDU×4", [9, 40], s("Accounting|Appraise", "Art/Craft", "First Aid", "Listen", "Psychology", "Spot Hidden", "Any2")),
  occ("Clergy, Member of the", "EDU×4", [9, 60], s("Accounting", "History", "Library Use", "Listen", "Other Language", "Interp", "Psychology", "Any")),
  occ("Computer Programmer/Technician", "EDU×4", [10, 70], s("Computer Use", "Electrical Repair", "Electronics", "Library Use", "Science:Mathematics", "Spot Hidden", "Any2"), ["Modern"]),
  occ("Hacker", "EDU×4", [10, 70], s("Computer Use", "Electrical Repair", "Electronics", "Library Use", "Spot Hidden", "Interp", "Any2"), ["Modern"]),
  occ("Cowboy/girl", "EDU×2+(DEX×2|STR×2)", [9, 20], s("Dodge", "Fighting|Firearms", "First Aid|Natural World", "Jump", "Ride", "Survival", "Throw", "Track")),
  occ("Craftsperson", "EDU×2+DEX×2", [10, 40], s("Accounting", "Art/Craft:any2", "Mechanical Repair", "Natural World", "Spot Hidden", "Any2")),
  occ("Assassin", "EDU×2+(DEX×2|STR×2)", [30, 60], s("Disguise", "Electrical Repair", "Fighting", "Firearms", "Locksmith", "Mechanical Repair", "Stealth", "Psychology")),
  occ("Bank Robber", "EDU×2+(STR×2|DEX×2)", [5, 75], s("Drive Auto", "Electrical Repair|Mechanical Repair", "Fighting", "Firearms", "Intimidate", "Locksmith", "Operate Heavy Machinery", "Any")),
  occ("Bootlegger/Thug", "EDU×2+STR×2", [5, 30], s("Drive Auto", "Fighting", "Firearms", "Interp2", "Psychology", "Stealth", "Spot Hidden")),
  occ("Burglar", "EDU×2+DEX×2", [5, 40], s("Appraise", "Climb", "Electrical Repair|Mechanical Repair", "Listen", "Locksmith", "Sleight of Hand", "Stealth", "Spot Hidden")),
  occ("Conman", "EDU×2+APP×2", [10, 65], s("Appraise", "Art/Craft:Acting", "Law|Other Language", "Listen", "Interp2", "Psychology", "Sleight of Hand")),
  occ("Criminal (freelance/solo)", "EDU×2+(DEX×2|APP×2)", [5, 65], s("Art/Craft (Acting)|Disguise", "Appraise", "Interp", "Fighting|Firearms", "Locksmith|Mechanical Repair", "Stealth", "Psychology", "Spot Hidden")),
  occ("Gun Moll", "EDU×2+APP×2", [10, 80], s("Art/Craft", "Interp2", "Fighting (Brawl)|Firearms (Handgun)", "Drive Auto", "Listen", "Stealth", "Any"), ["Classic"]),
  occ("Fence", "EDU×2+APP×2", [20, 40], s("Accounting", "Appraise", "Art/Craft:Forgery", "History", "Interp", "Library Use", "Spot Hidden", "Any")),
  occ("Forger/Counterfeiter", "EDU×4", [20, 60], s("Accounting", "Appraise", "Art/Craft:Forgery", "History", "Library Use", "Spot Hidden", "Sleight of Hand", "Any")),
  occ("Smuggler", "EDU×2+(APP×2|DEX×2)", [20, 60], s("Firearms", "Listen", "Navigate", "Interp", "Drive Auto|Pilot", "Psychology", "Sleight of Hand", "Spot Hidden")),
  occ("Street Punk", "EDU×2+(DEX×2|STR×2)", [3, 10], s("Climb", "Interp", "Fighting", "Firearms", "Jump", "Sleight of Hand", "Stealth", "Throw")),
  occ("Cult Leader", "EDU×2+APP×2", [30, 60], s("Accounting", "Interp2", "Occult", "Psychology", "Spot Hidden", "Any2")),
  occ("Deprogrammer", "EDU×4", [20, 50], s("Interp2", "Drive Auto", "Fighting (Brawl)|Firearms", "History", "Occult", "Psychology", "Stealth"), ["Modern"]),
  occ("Designer", "EDU×4", [20, 60], s("Accounting", "Art/Craft:Photography", "Art/Craft", "Computer Use|Library Use", "Mechanical Repair", "Psychology", "Spot Hidden", "Any")),
  occ("Dilettante", "EDU×2+APP×2", [50, 99], s("Art/Craft", "Firearms", "Other Language", "Ride", "Interp", "Any3"), ["Lovecraftian"]),
  occ("Diver", "EDU×2+DEX×2", [9, 30], s("Diving", "First Aid", "Mechanical Repair", "Pilot:Boat", "Science:Biology", "Spot Hidden", "Swim", "Any")),
  occ("Doctor of Medicine", "EDU×4", [30, 80], s("First Aid", "Medicine", "Other Language:Latin", "Psychology", "Science:Biology", "Science:Pharmacy", "Any2"), ["Lovecraftian"]),
  occ("Drifter", "EDU×2+(APP×2|DEX×2|STR×2)", [0, 5], s("Climb", "Jump", "Listen", "Navigate", "Interp", "Stealth", "Any2")),
  occ("Chauffeur", "EDU×2+DEX×2", [10, 40], s("Drive Auto", "Interp2", "Listen", "Mechanical Repair", "Navigate", "Spot Hidden", "Any")),
  occ("Driver", "EDU×2+(DEX×2|STR×2)", [9, 20], s("Accounting", "Drive Auto", "Listen", "Interp", "Mechanical Repair", "Navigate", "Psychology", "Any")),
  occ("Taxi Driver", "EDU×2+DEX×2", [9, 30], s("Accounting", "Drive Auto", "Electrical Repair", "Fast Talk", "Mechanical Repair", "Navigate", "Spot Hidden", "Any")),
  occ("Editor", "EDU×4", [10, 30], s("Accounting", "History", "Own Language", "Interp2", "Psychology", "Spot Hidden", "Any")),
  occ("Elected Official", "EDU×2+APP×2", [50, 90], s("Charm", "History", "Intimidate", "Fast Talk", "Listen", "Own Language", "Persuade", "Psychology")),
  occ("Engineer", "EDU×4", [30, 60], s("Art/Craft:Technical Drawing", "Electrical Repair", "Library Use", "Mechanical Repair", "Operate Heavy Machinery", "Science:Engineering", "Science:Physics", "Any")),
  occ("Entertainer", "EDU×2+APP×2", [9, 70], s("Art/Craft", "Disguise", "Interp2", "Listen", "Psychology", "Any2")),
  occ("Explorer", "EDU×2+(APP×2|DEX×2|STR×2)", [55, 80], s("Climb|Swim", "Firearms", "History", "Jump", "Natural World", "Navigate", "Other Language", "Survival"), ["Classic"]),
  occ("Farmer", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Art/Craft:Farming", "Drive Auto", "Interp", "Mechanical Repair", "Natural World", "Operate Heavy Machinery", "Track", "Any")),
  occ("Federal Agent", "EDU×4", [20, 40], s("Drive Auto", "Fighting:Brawl", "Firearms", "Law", "Persuade", "Stealth", "Spot Hidden", "Any")),
  occ("Firefighter", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Climb", "Dodge", "Drive Auto", "First Aid", "Jump", "Mechanical Repair", "Operate Heavy Machinery", "Throw")),
  occ("Foreign Correspondent", "EDU×4", [10, 40], s("History", "Other Language", "Own Language", "Listen", "Interp2", "Psychology", "Any")),
  occ("Forensic Surgeon", "EDU×4", [40, 60], s("Other Language:Latin", "Library Use", "Medicine", "Persuade", "Science:Biology", "Science:Forensics", "Science:Pharmacy", "Spot Hidden")),
  occ("Gambler", "EDU×2+(APP×2|DEX×2)", [8, 50], s("Accounting", "Art/Craft:Acting", "Interp2", "Listen", "Psychology", "Sleight of Hand", "Spot Hidden")),
  occ("Gangster Boss", "EDU×2+APP×2", [60, 95], s("Fighting", "Firearms", "Law", "Listen", "Interp2", "Psychology", "Spot Hidden")),
  occ("Gangster Underling", "EDU×2+(DEX×2|STR×2)", [9, 20], s("Drive Auto", "Fighting", "Firearms", "Interp2", "Psychology", "Any2")),
  occ("Gentleman/Lady", "EDU×2+APP×2", [40, 90], s("Art/Craft", "Interp2", "Firearms:Rifle/Shotgun", "History", "Other Language", "Navigate", "Ride")),
  occ("Hobo", "EDU×2+(APP×2|DEX×2)", [0, 5], s("Art/Craft", "Climb", "Jump", "Listen", "Locksmith|Sleight of Hand", "Navigate", "Stealth", "Any")),
  occ("Hospital Orderly", "EDU×2+STR×2", [6, 15], s("Electrical Repair", "Interp", "Fighting:Brawl", "First Aid", "Listen", "Mechanical Repair", "Psychology", "Stealth")),
  occ("Investigative Journalist", "EDU×4", [9, 30], s("Art/Craft", "Interp", "History", "Library Use", "Own Language", "Psychology", "Any2"), ["Lovecraftian"]),
  occ("Reporter", "EDU×4", [9, 30], s("Art/Craft:Acting", "History", "Listen", "Own Language", "Interp", "Psychology", "Stealth", "Spot Hidden"), ["Lovecraftian"]),
  occ("Judge", "EDU×4", [50, 80], s("History", "Intimidate", "Law", "Library Use", "Listen", "Own Language", "Persuade", "Psychology")),
  occ("Laboratory Assistant", "EDU×4", [10, 30], s("Computer Use|Library Use", "Electrical Repair", "Other Language", "Science:Chemistry", "Science:any2", "Spot Hidden", "Any")),
  occ("Laborer, Unskilled", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Drive Auto", "Electrical Repair", "Fighting", "First Aid", "Mechanical Repair", "Operate Heavy Machinery", "Throw", "Any")),
  occ("Lumberjack", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Climb", "Dodge", "Fighting:Chainsaw", "First Aid", "Jump", "Mechanical Repair", "Natural World|Science", "Throw")),
  occ("Miner", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Climb", "Science:Geology", "Jump", "Mechanical Repair", "Operate Heavy Machinery", "Stealth", "Spot Hidden", "Any")),
  occ("Lawyer", "EDU×4", [30, 80], s("Accounting", "Law", "Library Use", "Interp2", "Psychology", "Any2")),
  occ("Librarian", "EDU×4", [9, 35], s("Accounting", "Library Use", "Other Language", "Own Language", "Any4"), ["Lovecraftian"]),
  occ("Mechanic (and Skilled Trades)", "EDU×4", [9, 40], s("Art/Craft", "Climb", "Drive Auto", "Electrical Repair", "Mechanical Repair", "Operate Heavy Machinery", "Any2")),
  occ("Military Officer", "EDU×2+(DEX×2|STR×2)", [20, 70], s("Accounting", "Firearms", "Navigate", "First Aid", "Interp", "Psychology", "Any")),
  occ("Missionary", "EDU×2+APP×2", [0, 30], s("Art/Craft", "First Aid", "Mechanical Repair", "Medicine", "Natural World", "Interp", "Any2")),
  occ("Mountain Climber", "EDU×2+(DEX×2|STR×2)", [30, 60], s("Climb", "First Aid", "Jump", "Listen", "Navigate", "Other Language", "Survival", "Track")),
  occ("Museum Curator", "EDU×4", [10, 30], s("Accounting", "Appraise", "Archaeology", "History", "Library Use", "Occult", "Other Language", "Spot Hidden")),
  occ("Musician", "EDU×2+(APP×2|DEX×2)", [9, 30], s("Art/Craft:Instrument", "Interp", "Listen", "Psychology", "Any4")),
  occ("Nurse", "EDU×4", [9, 30], s("First Aid", "Listen", "Medicine", "Interp", "Psychology", "Science:Biology", "Science:Chemistry", "Spot Hidden")),
  occ("Occultist", "EDU×4", [9, 65], s("Anthropology", "History", "Library Use", "Interp", "Occult", "Other Language", "Science:Astronomy", "Any"), ["Lovecraftian"]),
  occ("Outdoorsman/woman", "EDU×2+(DEX×2|STR×2)", [5, 20], s("Firearms", "First Aid", "Listen", "Natural World", "Navigate", "Spot Hidden", "Survival", "Track")),
  occ("Parapsychologist", "EDU×4", [9, 30], s("Anthropology", "Art/Craft:Photography", "History", "Library Use", "Occult", "Other Language", "Psychology", "Any")),
  occ("Pharmacist", "EDU×4", [35, 75], s("Accounting", "First Aid", "Other Language:Latin", "Library Use", "Interp", "Psychology", "Science:Pharmacy", "Science:Chemistry")),
  occ("Photographer", "EDU×4", [9, 30], s("Art/Craft:Photography", "Interp", "Psychology", "Science:Chemistry", "Stealth", "Spot Hidden", "Any2")),
  occ("Photojournalist", "EDU×4", [10, 30], s("Art/Craft:Photography", "Climb", "Interp", "Other Language", "Psychology", "Science:Chemistry", "Any2")),
  occ("Pilot", "EDU×2+DEX×2", [20, 70], s("Electrical Repair", "Mechanical Repair", "Navigate", "Operate Heavy Machinery", "Pilot:Aircraft", "Science:Astronomy", "Any2")),
  occ("Aviator", "EDU×4", [30, 60], s("Accounting", "Electrical Repair", "Listen", "Mechanical Repair", "Navigate", "Pilot:Aircraft", "Spot Hidden", "Any"), ["Classic"]),
  occ("Police Detective", "EDU×2+(DEX×2|STR×2)", [20, 50], s("Art/Craft (Acting)|Disguise", "Firearms", "Law", "Listen", "Interp", "Psychology", "Spot Hidden", "Any"), ["Lovecraftian"]),
  occ("Uniformed Police Officer", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Fighting:Brawl", "Firearms", "First Aid", "Interp", "Law", "Psychology", "Spot Hidden", "Drive Auto|Ride"), ["Lovecraftian"]),
  occ("Private Investigator", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Art/Craft:Photography", "Disguise", "Law", "Library Use", "Interp", "Psychology", "Spot Hidden", "Any")),
  occ("Professor", "EDU×4", [20, 70], s("Library Use", "Other Language", "Own Language", "Psychology", "Any4"), ["Lovecraftian"]),
  occ("Prospector", "EDU×2+(DEX×2|STR×2)", [0, 10], s("Climb", "First Aid", "History", "Mechanical Repair", "Navigate", "Science:Geology", "Spot Hidden", "Any")),
  occ("Prostitute", "EDU×2+APP×2", [5, 50], s("Art/Craft", "Interp2", "Dodge", "Psychology", "Sleight of Hand", "Stealth", "Any")),
  occ("Psychiatrist", "EDU×4", [30, 80], s("Other Language", "Listen", "Medicine", "Persuade", "Psychoanalysis", "Psychology", "Science:Biology", "Science:Chemistry")),
  occ("Psychologist/Psychoanalyst", "EDU×4", [10, 40], s("Accounting", "Library Use", "Listen", "Persuade", "Psychoanalysis", "Psychology", "Any2")),
  occ("Researcher", "EDU×4", [9, 30], s("History", "Library Use", "Interp", "Other Language", "Spot Hidden", "Any3")),
  occ("Sailor, Naval", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Electrical Repair|Mechanical Repair", "Fighting", "Firearms", "First Aid", "Navigate", "Pilot:Boat", "Survival:Sea", "Swim")),
  occ("Sailor, Commercial", "EDU×2+(DEX×2|STR×2)", [20, 40], s("First Aid", "Mechanical Repair", "Natural World", "Navigate", "Interp", "Pilot:Boat", "Spot Hidden", "Swim")),
  occ("Salesperson", "EDU×2+APP×2", [9, 40], s("Accounting", "Interp2", "Drive Auto", "Listen", "Psychology", "Stealth|Sleight of Hand", "Any")),
  occ("Scientist", "EDU×4", [9, 50], s("Science:any3", "Computer Use|Library Use", "Other Language", "Own Language", "Interp", "Spot Hidden")),
  occ("Secretary", "EDU×2+(DEX×2|APP×2)", [9, 30], s("Accounting", "Art/Craft:Typing", "Interp2", "Own Language", "Library Use|Computer Use", "Psychology", "Any")),
  occ("Shopkeeper", "EDU×2+(APP×2|DEX×2)", [20, 40], s("Accounting", "Interp2", "Electrical Repair", "Listen", "Mechanical Repair", "Psychology", "Spot Hidden")),
  occ("Soldier/Marine", "EDU×2+(DEX×2|STR×2)", [9, 30], s("Climb|Swim", "Dodge", "Fighting", "Firearms", "Stealth", "Survival", "2of(First Aid,Mechanical Repair,Other Language)")),
  occ("Spy", "EDU×2+(APP×2|DEX×2)", [20, 60], s("Art/Craft (Acting)|Disguise", "Firearms", "Listen", "Other Language", "Interp", "Psychology", "Sleight of Hand", "Stealth")),
  occ("Student/Intern", "EDU×4", [5, 10], s("Own Language|Other Language", "Library Use", "Listen", "Any3", "Any2")),
  occ("Stuntman", "EDU×2+(DEX×2|STR×2)", [10, 50], s("Climb", "Dodge", "Electrical Repair|Mechanical Repair", "Fighting", "First Aid", "Jump", "Swim", "Diving|Drive Auto|Pilot|Ride")),
  occ("Tribe Member", "EDU×2+(STR×2|DEX×2)", [0, 15], s("Climb", "Fighting|Throw", "Listen", "Natural World", "Occult", "Spot Hidden", "Swim", "Survival")),
  occ("Undertaker", "EDU×4", [20, 40], s("Accounting", "Drive Auto", "Interp", "History", "Occult", "Psychology", "Science:Biology", "Science:Chemistry")),
  occ("Union Activist", "EDU×4", [5, 30], s("Accounting", "Interp2", "Fighting:Brawl", "Law", "Listen", "Operate Heavy Machinery", "Psychology")),
  occ("Waitress/Waiter", "EDU×2+(APP×2|DEX×2)", [9, 20], s("Accounting", "Art/Craft", "Dodge", "Listen", "Interp2", "Psychology", "Any")),
  occ("Clerk/Executive", "EDU×4", [9, 20], s("Accounting", "Own Language|Other Language", "Law", "Library Use|Computer Use", "Listen", "Interp", "Any2")),
  occ("Middle/Senior Manager", "EDU×4", [20, 80], s("Accounting", "Other Language", "Law", "Interp2", "Psychology", "Any2")),
  occ("Zealot", "EDU×2+(APP×2|POW×2)", [0, 30], s("History", "Interp2", "Psychology", "Stealth", "Any3")),
  occ("Zookeeper", "EDU×4", [9, 40], s("Animal Handling", "Accounting", "Dodge", "First Aid", "Natural World", "Medicine", "Science:Pharmacy", "Science:Zoology")),
];

export function findOccupation(name: string): Occupation | undefined {
  return OCCUPATIONS.find((o) => o.name === name);
}
