/**
 * Lifepath tables for everyone but witchers (rulebook p.25-30). Every list is indexed by a d10
 * roll (first entry = 1) unless noted otherwise.
 */

export type Homeland = { name: string; skill: string };

export const NORTHERN_KINGDOMS: Homeland[] = [
  { name: "Redania", skill: "Education" },
  { name: "Kaedwen", skill: "Endurance" },
  { name: "Temeria", skill: "Charisma" },
  { name: "Aedirn", skill: "Crafting" },
  { name: "Lyria and Rivia", skill: "Resist Coercion" },
  { name: "Kovir and Poviss", skill: "Business" },
  { name: "Skellige", skill: "Courage" },
  { name: "Cidaris", skill: "Sailing" },
  { name: "Verden", skill: "Wilderness Survival" },
  { name: "Cintra", skill: "Human Perception" },
];

export const NILFGAARD_HEARTLAND: Homeland = { name: "Heart of Nilfgaard", skill: "Deceit" };

export const NILFGAARD_VASSALS: Homeland[] = [
  { name: "Vicovaro", skill: "Education" },
  { name: "Angren", skill: "Wilderness Survival" },
  { name: "Nazair", skill: "Brawling" },
  { name: "Metinna", skill: "Riding" },
  { name: "Mag Turga", skill: "Endurance" },
  { name: "Gheso", skill: "Stealth" },
  { name: "Ebbing", skill: "Deduction" },
  { name: "Maecht", skill: "Charisma" },
  { name: "Gemmera", skill: "Intimidation" },
  { name: "Etolia", skill: "Courage" },
];

export const DOL_BLATHANNA: Homeland = { name: "Dol Blathanna", skill: "Social Etiquette" };
export const MAHAKAM: Homeland = { name: "Mahakam", skill: "Crafting" };

/** The three columns most origin tables are split into. */
export type Culture = "north" | "nilfgaard" | "elder";

export const FAMILY_FATE: Record<Culture, string[]> = {
  north: [
    "War scattered your family, and you don't know where most of your relatives are.",
    "Your family was imprisoned for a crime or a false charge. Only you escaped.",
    "Your family home is cursed: either the fields bear nothing or ghosts walk the rooms. It is too dangerous to stay.",
    "War left your family in dire straits, and to survive they turned to crime.",
    "Your family is deep in debt from gambling or loans. You badly need money.",
    "Your family is feuding with another family. You may not even remember how it started.",
    "For some reason your family is hated in your home town, and nobody wants anything to do with your relatives.",
    "Bandits once robbed your family blind and slaughtered your relatives. You are the only survivor.",
    "Your family keeps a sinister secret. If anyone learns it, you are finished.",
    "Your family members despise each other. None of those you grew up with are on speaking terms.",
  ],
  nilfgaard: [
    "Your family was sold into slavery for a crime against the Empire or on a false charge. Only you got away.",
    "Your family was exiled to the Korath desert, and you probably spent much of your youth trying to survive there.",
    "A renegade mage killed your family, out of a grudge or plain bloodlust. Either way, you are alone.",
    "You don't know where your relatives are. One day they simply got up and left.",
    "Your family was executed for treason. Only you escaped the same grim end.",
    "Your family was stripped of all its titles and turned out of your home, and you had to survive among commoners.",
    "A mage in your family dragged the family name through the mud, flaunting the gift like a Northerner.",
    "You disgraced your family before the Empire. What you did, or failed to do, stained your name and harmed them.",
    "Your family keeps a sinister secret. If anyone learns it, the family and its good name are finished. You must guard it with your life.",
    "Your family was murdered. They stood in someone's way, or someone used them to get at a more powerful person.",
  ],
  elder: [
    "Your family is said to sympathise with humans, so your relatives are little loved at home.",
    "Your kin became outcasts for disagreeing with the majority, and they no longer speak to you or your family.",
    "Your family died in the war with Nilfgaard. They may have fought in it, or simply been its victims.",
    "Your family has been feuding with another for generations. You may not even remember why.",
    "Your family was stripped of all its titles. You were turned out of your home and barely got by.",
    "When you were very young your family raided human settlements for food, and perhaps to take revenge on humans.",
    "A ghost has moved into your family home, probably because many died there in the war against humans.",
    "Your family split over a human married to your brother, sister or another relative. Some accept them, some hate them.",
    "Humans killed your relatives, taking them for Scoia'tael. They may simply have been cut down or hanged without trial.",
    "One of your ancestors was a notorious traitor. Other members of the Elder Races look askance at your family.",
  ],
};

export const PARENT_FATE: Record<Culture, string[]> = {
  north: [
    "Died in the war with Nilfgaard, fighting in it or falling victim to it.",
    "Abandoned you in the forest. Perhaps the family could not feed another mouth, or perhaps it was an accident.",
    "Cursed by a mage or someone who hated them. The curse proved fatal.",
    "Sold you for gold or traded you for goods or services. They evidently needed the money more than you.",
    "Joined a gang. You often met its members and sometimes had to work for it.",
    "Killed by a monster.",
    "Executed on a false charge, either as a scapegoat or for being in the wrong place at the wrong time.",
    "Died of the plague. It could not be cured; all you could do was ease the suffering.",
    "Deserted to the Nilfgaardians, selling them information or simply crossing the border.",
    "Carried off by aristocrats, probably because a local lordling or their son took a fancy to someone.",
  ],
  nilfgaard: [
    "Died in one of the Northern Wars, as a soldier or called up when the war began.",
    "Poisoned, perhaps by a rival or someone who wanted them out of the way.",
    "Taken in for questioning by the secret police. A week later the body was found hanged in the street.",
    "Killed by a renegade mage, probably for wanting to hand the mage over to the Empire.",
    "Imprisoned for the illegal use of magic, for a real crime or on a slanderous report.",
    "Exiled to the Korath desert for a serious crime that was too risky to punish with execution.",
    "Cursed by a mage who probably wanted revenge.",
    "Simply left you one day and vanished. You probably don't know why.",
    "Sold into slavery for a crime against the Empire or on a false report.",
    "Sent north as a double agent. All you probably know is that they serve the Emperor.",
  ],
  elder: [
    "Counted as a member of a Scoia'tael band, which earns them hostile looks.",
    "Betrayed their own people by handing members of the Elder Races to humans, so they are not welcome at home.",
    "Took their own life in despair, having lost hope that their people's former glory would return.",
    "Fell victim to human racism on their travels. After the pogrom the bodies were displayed on pikes.",
    "Obsessed with restoring the former glory of their people, and would sacrifice anything for that goal.",
    "Exiled from home for a crime, for disagreeing with the majority, or for some other reason.",
    "Cursed.",
    "Gave you to another family so that you would survive, because they could not care for you themselves.",
    "Joined the Scoia'tael to take revenge on the humans they believe ruined their lives.",
    "Died in an \"accident\". A powerful enemy probably got rid of them at last.",
  ],
};

export type FamilyStatus = {
  title: string;
  benefit: string;
  reputation?: number;
  skill?: string;
  gear?: { name: string; quantity: number }[];
};

const gear = (name: string, quantity = 1) => [{ name, quantity }];

const nobility: FamilyStatus = { title: "Aristocracy", benefit: "Noble charter (+2 reputation)", reputation: 2, gear: gear("Noble charter") };
const knighthood: FamilyStatus = { title: "Knighthood", benefit: "Personal coat of arms (+1 reputation)", reputation: 1, gear: gear("Personal coat of arms") };
const merchants: FamilyStatus = { title: "Merchant family", benefit: "Two acquaintances" };
const artisans: FamilyStatus = {
  title: "Craftsman family",
  benefit: "Three common blueprints or formulae",
  gear: gear("Common blueprint or formula", 3),
};
const artists: FamilyStatus = { title: "Artist family", benefit: "A musical instrument and a friend", gear: gear("Musical instrument") };
const peasants: FamilyStatus = { title: "Peasant family", benefit: "Lucky charm (+1 Luck)", gear: gear("Lucky charm") };

/** d10, weighted by repeating entries. */
export const FAMILY_STATUS: Record<Culture, FamilyStatus[]> = {
  north: [
    nobility,
    { title: "Under a mage's care", benefit: "Chronicle (+1 Education)", skill: "Education", gear: gear("Chronicle") },
    knighthood,
    merchants,
    artisans,
    artists,
    artists,
    peasants,
    peasants,
    peasants,
  ],
  nilfgaard: [
    nobility,
    { title: "High priesthood", benefit: "Holy symbol (+1 Courage)", skill: "Courage", gear: gear("Holy symbol") },
    knighthood,
    artisans,
    merchants,
    { title: "Slavery", benefit: "A trained bird or snake", gear: gear("Trained bird or snake") },
    { title: "Slavery", benefit: "A trained bird or snake", gear: gear("Trained bird or snake") },
    peasants,
    peasants,
    peasants,
  ],
  elder: [
    nobility,
    { ...knighthood, title: "Noble warrior" },
    merchants,
    { title: "Scholar family", benefit: "Chronicle (+1 Education)", skill: "Education", gear: gear("Chronicle") },
    artists,
    artisans,
    artisans,
    { ...peasants, title: "Low birth" },
    { ...peasants, title: "Low birth" },
    { ...peasants, title: "Low birth" },
  ],
};

export type Friend = { who: string; memento: string };

export const FRIENDS: Record<Culture, Friend[]> = {
  north: [
    { who: "The Church", memento: "Holy text" },
    { who: "An artisan", memento: "Souvenir you made yourself" },
    { who: "A count", memento: "Silver ring" },
    { who: "A mage", memento: "Pendant" },
    { who: "A witch", memento: "Black magic doll" },
    { who: "A cursed one", memento: "Carved totem" },
    { who: "An artist", memento: "Poster or ticket" },
    { who: "A merchant", memento: "Coin you earned" },
    { who: "A criminal", memento: "Mask" },
    { who: "A soldier", memento: "Battle trophy" },
  ],
  nilfgaard: [
    { who: "The cult of the Great Sun", memento: "Ceremonial mask" },
    { who: "An exile", memento: "Bright multicoloured badge" },
    { who: "A count", memento: "Silver necklace" },
    { who: "A mage", memento: "Emblem" },
    { who: "An investigator", memento: "Magnifying glass" },
    { who: "A mage hunter", memento: "Dimeritium ring" },
    { who: "A soldier", memento: "Battle trophy" },
    { who: "An artisan", memento: "Trinket you made yourself" },
    { who: "A sentient monster", memento: "Strange totem" },
    { who: "An artist", memento: "Gift from an admirer" },
  ],
  elder: [
    { who: "A human", memento: "Straw doll" },
    { who: "An artisan", memento: "Small souvenir you made yourself" },
    { who: "A noble warrior", memento: "Keepsake of a battle" },
    { who: "Someone of high birth", memento: "Signet ring" },
    { who: "An artist", memento: "Poster or ticket" },
    { who: "A raider", memento: "Shoulder bag" },
    { who: "A sage", memento: "Book of tales" },
    { who: "A criminal", memento: "Mask" },
    { who: "A hunter", memento: "Hunting trophy" },
    { who: "A lowland peasant", memento: "Peasant's shovel" },
  ],
};

export const SIBLING_AGES = [
  "younger",
  "younger",
  "younger",
  "younger",
  "younger",
  "older",
  "older",
  "older",
  "older",
  "twin",
];

export const SIBLING_ATTITUDES = [
  "wishes you dead",
  "hates you",
  "envies you",
  "thinks nothing special of you",
  "thinks nothing special of you",
  "thinks nothing special of you",
  "thinks nothing special of you",
  "loves you",
  "looks up to you",
  "is jealous of you",
];

export const SIBLING_TRAITS = [
  "modest",
  "aggressive",
  "kind",
  "quirky",
  "thoughtful",
  "talkative",
  "romantic",
  "strict",
  "gloomy",
  "childish",
];
