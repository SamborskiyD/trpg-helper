/** The witcher's own lifepath (rulebook p.238-245). Lists are indexed by a d10 roll. */
import type { StatKey } from "../types";

export type TrainingStart = { title: string; text: string; trialModifier: number };

export const TRAINING_STARTS: TrainingStart[] = [
  { title: "Infancy", text: "Taken to a witcher school at 1 or 2 years old, you remember nothing else (-2 to the Trial of the Grasses).", trialModifier: -2 },
  { title: "Early childhood", text: "Taken to a witcher school at 4 to 6 years old, you remember a normal life.", trialModifier: 0 },
  { title: "Late childhood", text: "Taken to a witcher school at 8 to 11 years old; memories of home helped you through the Trial (+2).", trialModifier: 2 },
];

/** d10: entry i covers roll i + 1. */
export const TRAINING_START_ROLLS = [0, 0, 1, 1, 1, 1, 1, 1, 2, 2];

export type School = { name: string; perk: string; vigor?: number };

/** d10, two rolls each. */
export const SCHOOLS: School[] = [
  { name: "School of the Wolf", perk: "No penalties for strong attacks" },
  { name: "School of the Griffin", perk: "+2 Vigor", vigor: 2 },
  { name: "School of the Cat", perk: "Immune to all non-magical attempts at seduction" },
  { name: "School of the Viper", perk: "No penalties for fighting with two weapons" },
  { name: "School of the Bear", perk: "-2 to armour encumbrance value" },
];

export type Change = {
  title: string;
  text: string;
  stats?: Partial<Record<StatKey, number>>;
  skills?: Record<string, number>;
  trialModifier?: number;
  vigor?: number;
  hp?: number;
  sta?: number;
};

export const EARLY_TRAINING: Change[] = [
  { title: "Gauntlet injury", text: "You broke a leg on the obstacle course and it never healed right (-1 SPD).", stats: { spd: -1 } },
  { title: "Stolen knowledge", text: "You crept into the library and copied a secret witcher diagram (+1 witcher diagram)." },
  { title: "Made a rival", text: "Another trainee still hates you (1 witcher enemy)." },
  { title: "Easy mutations", text: "You took well to the mutagenic mushrooms (+2 to the Trial of the Grasses).", trialModifier: 2 },
  { title: "Magic gone wrong", text: "A botched sign damaged your body (-1 Vigor).", vigor: -1 },
  { title: "Best in class", text: "You were among the finest swordsmen of your year (+1 Swordsmanship).", skills: { Swordsmanship: 1 } },
  { title: "Bad reaction to mutagens", text: "You were allergic to the mutagenic mushrooms (-2 to the Trial of the Grasses).", trialModifier: -2 },
  { title: "Made a friend", text: "You grew close to another trainee (1 witcher friend)." },
  { title: "Pendulum injury", text: "You fell from the pendulum posts and broke several bones (-1 REF).", stats: { ref: -1 } },
  { title: "Deep study", text: "You spent your free hours over books on monsters (+1 Witcher Training).", skills: { "Witcher Training": 1 } },
];

const survived: Change = { title: "Acceptable mutations", text: "The Trial of the Grasses went well, bar the memory of terrible pain." };
const severe: Change = {
  title: "Heavy toll",
  text: "The Trial was hard on you; you lived, but your mind is scarred (-1 EMP).",
  stats: { emp: -1 },
};

export const TRIALS: Change[] = [
  {
    title: "Nearly died",
    text: "The Trial all but destroyed your body; body and mind are damaged for good (-1 EMP, -1 BODY).",
    stats: { emp: -1, body: -1 },
  },
  severe,
  severe,
  survived,
  survived,
  survived,
  survived,
  survived,
  survived,
  {
    title: "Extra mutations",
    text: "Your body took superbly to the Trial and gained further mutations (+1 EMP, +1 DEX).",
    stats: { emp: 1, dex: 1 },
  },
];

export const KEY_EVENTS: { title: string; text: string }[] = [
  { title: "Child of Surprise", text: "You invoked the Law of Surprise and received a child, whose fate is in your hands." },
  { title: "Attacked by a sentient monster", text: "A hunt turned against you and you nearly became the prey." },
  { title: "Fought beside a knight", text: "Fighting shoulder to shoulder with a noble knight changed how you see knights and your own work." },
  { title: "Captured by a mage", text: "A mage held you prisoner and experimented on you to learn the secrets of the mutations." },
  { title: "Served a noble", text: "You worked for a nobleman: good pay, but you hid much of what you did to spare the family shame." },
  { title: "Beyond the borders", text: "You travelled past the edge of the Continent and saw lands most have never heard of." },
  { title: "A serious relationship", text: "You fell in love and even thought of settling down. You still remember it now and then." },
  { title: "Defended your keep", text: "You stayed to fight a siege of a witcher keep against the odds, and watched your comrades die." },
  { title: "Infamy", text: "You rid a town of a monster, and the frightened people turned on you." },
  { title: "Hero's welcome", text: "A village you saved from a monster treated you as a hero, a kindness you have not met since." },
];

export const SITUATIONS: { title: string; text: string }[] = [
  { title: "Retained witcher", text: "You are under contract to merchants, a noble house or an important person and hunt whoever they name." },
  { title: "Looking for work", text: "Monsters grow rare; you are always on the road and never stay anywhere long." },
  { title: "Hermit", text: "You left the trade to live in the wilds, and have only now returned as monsters come back." },
  { title: "A normal life", text: "You have spent decades trying to leave witchering behind and live almost like anyone else." },
  { title: "Dangerous criminal", text: "Fed up with human ingratitude, you decided to prey on people instead of monsters." },
];

/** d10: which of SITUATIONS a roll gives. */
export const SITUATION_ROLLS = [0, 1, 2, 2, 2, 2, 2, 2, 3, 4];

export type Risk = {
  name: string;
  /** Chance, in percent, that danger strikes during a decade. */
  danger: number;
  /** d10 outcome: entry i covers roll i + 1. */
  outcomes: ("Benefit" | "Ally" | "Hunt" | "Nothing")[];
};

const outcomes = (benefit: number, ally: number, hunt: number): Risk["outcomes"] => [
  ...Array<"Benefit">(benefit).fill("Benefit"),
  ...Array<"Ally">(ally).fill("Ally"),
  ...Array<"Hunt">(hunt).fill("Hunt"),
  ...Array<"Nothing">(10 - benefit - ally - hunt).fill("Nothing"),
];

export const RISKS: Risk[] = [
  { name: "Cautious", danger: 10, outcomes: outcomes(1, 1, 1) },
  { name: "Normal", danger: 25, outcomes: outcomes(1, 1, 3) },
  { name: "Moderate", danger: 50, outcomes: outcomes(2, 5, 1) },
  { name: "Risky", danger: 75, outcomes: outcomes(5, 2, 2) },
];

export const SURPRISE_GIFTS = [
  "a child",
  "a dog",
  "a horse",
  "a new plough",
  "a cat",
  "a barrel of ale",
  "a jewel worth {amount} crowns",
  "a weapon worth up to 500 crowns",
  "an ox",
  "a mule",
];

export const RUIN_FINDS = [
  "Elven enhancement",
  "Elven enhancement",
  "Elven messer",
  "Elven messer",
  "Dwarven enhancement",
  "Dwarven enhancement",
  "Gnomish hand crossbow",
  "Gnomish hand crossbow",
  "Dwarven cloak",
  "Dwarven cloak",
];

/** Witcher friendships run colder than other people's: most stay acquaintances. */
export const WITCHER_CLOSENESS = [
  ...Array<string>(6).fill("acquaintances"),
  ...Array<string>(3).fill("friends"),
  "inseparable",
];

export const ALLY_DEATHS = [
  "in a bandit attack",
  "in a bandit attack",
  "in a bandit attack",
  "in a monster attack",
  "in a monster attack",
  "in a monster attack",
  "in war",
  "in war",
  "in war",
  "peacefully",
];

export const MONSTER_CLASSES = [
  "Specters",
  "Cursed ones",
  "Hybrids",
  "Insectoids",
  "Elementa",
  "Relicts",
  "Ogroids",
  "Draconids",
  "Necrophages",
  "Vampires",
];

export const HUNT_PLACES = [
  "in a forest",
  "in a building",
  "in an abandoned building",
  "on the sea coast",
  "in the mountains",
  "in a city",
  "in a cemetery",
  "in a village",
  "by a river",
  "in a cave",
];

export const HUNT_ENDINGS = [
  "you took your pay and left",
  "you took your pay and left",
  "the employer refused to pay",
  "the employer refused to pay",
  "the employer paid in goods",
  "the employer paid in goods",
  "the fight was especially hard",
  "the fight was especially hard",
  "the fight was surprisingly easy",
  "the fight was surprisingly easy",
];

export const HUNT_TWISTS = [
  "the monster wasn't real",
  "it was all because of a curse",
  "the monster was already dead",
  "it wasn't what you thought it was",
  "the employer wanted the monster caught",
  "the employer was to blame for it all",
  "the monster was harmless",
  "it was a trap for you",
  "it was far worse than you had been told",
  "a mage was behind it all",
];

export const WITCHER_DEBTS = "Broken gear, gwent and the like left you owing {amount} crowns to an establishment or a noble house.";

/** Events of a dangerous decade: d10. Entries with `detail` roll again in that table. */
export const DANGER_EVENTS: { title: string; text: string; detail?: "accusation" | "betrayal" | "loss" }[] = [
  { title: "Debt", text: WITCHER_DEBTS },
  { title: "A sentient monster escaped", text: "A troll, katakan, werewolf or other thinking monster you hunted got away, and may come for you." },
  { title: "Addiction", text: "Times were hard and you got hooked on something." },
  { title: "Imprisonment", text: "You spent {amount} years in prison, on a false charge or for a crime you did commit." },
  { title: "False accusation", text: "Someone wanted rid of you, or you made a handy scapegoat.", detail: "accusation" },
  { title: "Betrayal", text: "A friend or loved one betrayed you.", detail: "betrayal" },
  { title: "Friend or loved one killed", text: "Someone close to you was killed.", detail: "loss" },
  { title: "Outlawed", text: "A kingdom wants you for a crime, real or invented, and its guards are looking for you." },
  { title: "Manipulation", text: "You were tricked into breaking neutrality, and those who know your name know it." },
  { title: "Curse", text: "You were cursed. The Game Master decides the curse and how it may be lifted." },
];

/** A witcher's own betrayal table (p.245): 8-10 is an attack, not the betrayal by a friend of p.32. */
export const WITCHER_BETRAYALS = [
  ...Array<string>(3).fill("you are being blackmailed"),
  ...Array<string>(4).fill("your secret was exposed"),
  ...Array<string>(3).fill("you were attacked"),
];

export const LOSSES = [
  "killed by a monster",
  "killed by a monster",
  "killed by a monster",
  "executed",
  "executed",
  "executed",
  "murdered",
  "murdered",
  "poisoned",
  "poisoned",
];

export const WOUNDS: Change[] = [
  { title: "Stiff knee", text: "Your knee never recovered (-1 SPD).", stats: { spd: -1 } },
  { title: "Damaged eye", text: "You see poorly on one side (-1 to sight-based Awareness)." },
  { title: "Stiff arm", text: "One arm no longer bends well (-1 Melee with that arm)." },
  { title: "Damaged fingers", text: "You can't cast signs with that hand." },
  { title: "Lodged arrowhead", text: "A barbed arrowhead is stuck deep in the muscle (-1 Physique).", skills: { Physique: -1 } },
  { title: "Short of breath", text: "A punctured lung or toxic fumes left your lungs weak (-5 Stamina).", sta: -5 },
  {
    title: "Great scar",
    text: "A wound disfigured your face (-2 Charisma and Seduction).",
    skills: { Charisma: -2, Seduction: -2 },
  },
  { title: "Damaged nose", text: "You can barely track by scent (-2 Wilderness Survival when tracking by scent)." },
  { title: "Poison damage", text: "Toxins weakened your body (-5 HP).", hp: -5 },
  { title: "Half deaf", text: "You hear poorly (-1 to hearing-based Awareness)." },
];

/** Enemy columns: one d10 roll per column, two results each. */
export const WITCHER_ENEMY = {
  gender: ["male", "female", "male", "female", "male"] as const,
  who: ["Noble", "Mercenary", "Warrior", "Merchant", "Criminal"],
  cause: ["slander against you", "a plan of theirs you foiled", "betraying you", "a relative of theirs you killed", "deceiving you"],
  power: ["social standing", "knowledge", "physical strength", "minions", "magic"],
  escalation: [
    "the feud is all but forgotten",
    "looking to stab you in the back",
    "open hostility",
    "hunts you for revenge",
    "out for your blood",
  ],
};

export const ENEMY_DEATHS = [
  "in war",
  "in war",
  "in war",
  "killed by you",
  "killed by you",
  "killed by you",
  "in a monster attack",
  "in a monster attack",
  "in a monster attack",
  "peacefully",
];
