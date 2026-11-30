/**
 * The job system (book p.50-87): Method I is 6 "basic" jobs (roll 1d6); Method II is a 36-job grid
 * (roll 2d6: first die picks the row, second die the column). JOBS below is the flat union of both
 * (42 distinct jobs) — the generator just picks one uniformly rather than simulating "choose a
 * method, then roll its dice" step by step, since there are no player choices along the way either
 * way the result lands on one specific job.
 *
 * A gear entry containing "{item}" defers to the universal LEFT PAW chart (see item-chart.ts) —
 * some jobs roll it again for their own WRONG PAW gear instead of having their own table.
 */
export type JobDef = {
  name: string;
  treat: string;
  /** Roll 1-N into this (index 0 = roll 1). `null` means this job has no ordinary gear table —
   *  see SAUCEROR_SPELL_PARTS / WARLOCK_UNDEAD_* in generate.ts for its special-cased gear. */
  gear: readonly string[] | null;
  /** A second 1d6 table some jobs roll for a companion critter/mount/pet. */
  companion?: { label: string; items: readonly string[] };
};

export const JOBS: readonly JobDef[] = [
  // Method I (roll 1d6)
  {
    name: "Bard",
    treat: "+SPEAK HUMAN: Speaks perfect Human, albeit with an odd accent.",
    gear: ["Guitar", "Human Phrasebook", "Beret", "Glitter", "Harmonica", "Bathrobe"],
  },
  {
    name: "Barkbarian",
    treat: "+RAGE: Successfully Barking like a Kobold removes a Death Check.",
    gear: ["Tooth Sharpener", "Chains", "A Big DAM Weapon", "A Big Rock", "A wolf mount", "A Heavy Metal Guitar"],
  },
  {
    name: "Chef",
    treat: "+IRON CHEF: Advantage to cook non-food items into meals, or food items into weapons.",
    gear: ["1d6 Scrolls of Magic Meatball!", "Iron Rations", "Cooking Iron", "Iron Utensil", "Tattoos", "A Whole Pig"],
  },
  {
    name: "Criminal",
    treat: "+SWIPE!: Take a Death Check to “find” another player's item in your pocket.",
    gear: ["Backpack", "Bag Cutter", "Cardboard Box of Sneaking", "Bag with Money Symbol", "Thief Tool", "Jangly Bells"],
  },
  {
    name: "Guard",
    treat:
      "+SHINY!: Take a Death Check to force another Kobold to give up their weapon (or they take the Death Check instead).",
    gear: ["Well-Used Weapon", "Sauce Pan Helmet", "Colander Helmet", "Heirloom Club", "An Old War Wound", "Knee-Seeking Arrow"],
  },
  {
    name: "Wizard's Lackey",
    treat: "+LACKEY: When casting spells, make a CHAOS SAVE to avoid a Death Check.",
    gear: ["One Nifty Spell", "Two Rando Spells", "Three Nifty Spells", "Four Rando Spells", "Five Nifty Spells", "Six Rando Spells"],
  },

  // Method II (roll 2d6: row, then column)
  {
    name: "Alchoholemist",
    treat: "+DRUNK: Never saves when drinking booze.",
    gear: [
      "Shaker",
      "Stirrer",
      "Bottle of “The Good Stuff”",
      "1d6 Scrolls of Summon “The Usual”!",
      "Jar of Olives",
      "Bag of Holding (Ice)",
    ],
  },
  {
    name: "Babysitter",
    treat: "+BABYSITTING: Can sense and speak to babies; great at diapers and calming them down.",
    gear: ["1d6 Scrolls of Summon Bottle!", "Baby Rattle", "Spiked Mace", "Telephone", "Binky", "1d6 Scrolls of Exploding Diaper!"],
  },
  {
    name: "Big, Red, Anti-Paladin",
    treat: "+BIG, RED, SMITEY: Your die always explodes on Effect rolls against non-believers.",
    gear: [
      "1d6 Scrolls of Great Balls of Fire!",
      "Big, Red, Flammable Paint",
      "Big, Red, Flaming Book of VOR",
      "Big, Red, Flaming Sword",
      "Big, Red, Flaming Shield",
      "1d6 Scrolls of Lay On Paws!",
    ],
  },
  {
    name: "Bishop",
    treat:
      "+MITRE OF VOR!: Take a Death Check to recite a Commandment of Vor; it becomes an active rule for 1d6 turns, or until it stops being funny.",
    gear: [
      "Vor's Big Book of Coloring Activities",
      "Box of Indulgent Chocolates",
      "The Holy Flame Thrower!",
      "Matches!",
      "Censer of Vor",
      "Holy Hand Grenade of Vor!",
    ],
  },
  {
    name: "Bootlicker",
    treat: "+SOCIAL SKILLS: Advantage on talking your way into or out of something.",
    gear: ["Spare Boot", "Yellow Belly Paint", "Boot Spice", "Big Tie", "Spare Tongue", "Winning Smile Brand Teeth Polish"],
  },
  {
    name: "Braumeister",
    treat: "+BEER HELMET: Your helmet holds two drinks, keeping your paws free.",
    gear: ["Beer Stein", "Bag of Bottle Caps", "Red Plastic Cup (it's “solo”)", "Tappa Tappa Paddle", "Tickets to see Dave", "A d6 Pack of Brewskis"],
  },
  {
    name: "Bureaucrat",
    treat: "+RED TAPE: Advantage on FEET rolls; you're never “there” when a Random Horrible Death happens nearby.",
    gear: ["Diplomatic Attaché Case", "An Official Stamp", "Your 2-cents", "Official Papers", "A Soapbox", "Running Shoes"],
  },
  {
    name: "Cave Ranger",
    treat: "+PET TRICKS!: Befriend a critter you can speak to; take a Death Check to teach it a trick.",
    gear: [
      "Twin Curvy Blades",
      "A Backpack (holds extra item)",
      "McCavey's Cave Guide to Cave Stuff",
      "Longbow",
      "Jar of Hawks' Eyes",
      "1d6 Scrolls of Release the Panthers!",
    ],
    companion: { label: "Critter", items: ["Goldfish", "Spider", "Chicken", "Wolf", "Goat", "Crow"] },
  },
  {
    name: "Canon Kobold",
    treat: "+ITS A TRAP: Advantage to set or disarm traps.",
    gear: ["A NIFTY Spell", "You breathe Fire!", "Fake Dragon Wings", "A bear trap", "A trap bear", "A RANDO Spell"],
  },
  {
    name: "Cannon Kobold",
    treat: "+ACTUAL CANNON!: Launch yourself from your cannon on your turn, dealing damage nearby.",
    gear: ["Cannon Ball", "Oversized Goggles", "Sparklers", "Explosives!", "A Chicken paramour", "Miniature Cannon!"],
  },
  {
    name: "Court Jester",
    treat: "+SHTICK: Immune to damage you directly cause to yourself.",
    gear: ["1d6 Scrolls of Dance Remix!", "1d6 Cream Pies", "A Kobold Puppet", "1d6 Banana Peels", "Juggling Balls", "Anvil"],
  },
  {
    name: "Cowpoke",
    treat: "+DOGGIE: Advantage when riding something.",
    gear: ["Spurs", "Lasso", "A Lasso named Ted", "Sarsaparilla", "Mouth Harp", "The Baccy"],
    companion: { label: "Mount", items: ["Big Lizard", "Dire Rat", "Chicken", "Goat", "Bike", "Skateboard"] },
  },
  {
    name: "Dungeon Meister",
    treat: "+NARRATOR!: Take a Death Check to change the die type anyone is rolling.",
    // Gear is 1d12, not 1d6 — the only job that deviates.
    gear: [
      "A Mysteriously Powerful Amulet!",
      "Dungeon Meister Screen",
      "Painted Lead Miniatures!",
      "Polyhedral Dice",
      "Polyhedral Dice",
      "Polyhedral Dice",
      "Gaming Books",
      "Gaming Books",
      "Gaming Books",
      "Gaming Books",
      "Gaming Books",
      "A Mysteriously Powerful Omelet!",
    ],
  },
  {
    name: "F'n Troll",
    treat: "+UM, ACTUALLY!: Take a Death Check to correct someone's last action, making them redo it.",
    gear: ["1d6 Scrolls of Create Trash Fire!", "A Mouse", "Bucket of Dank Memes", "The Net", "Keys and a Board", "Sock Puppet"],
  },
  {
    name: "Follow-Vor",
    treat: "+PIEOUS: When you die, someone nearby may follow you to VOR.",
    gear: [
      "1d6 Scrolls of Endless Buffet!",
      "The Book of Vormman",
      "Pamphlets on the Word of Vor",
      "Flowers",
      "Tom Tom Drum",
      "1d6 Scrolls of Big Red God's Big Red Bolt of Lightning!",
    ],
  },
  {
    name: "Hacktor",
    treat: "+Costume Department!: Take a Death Check to quickly change into any costume.",
    gear: ["Stunt Double (dummy)", "Stage Knife", "Special Effects Makeup", "Bag Full-O-Drama", "Overly Dramatic Skull", "Script"],
  },
  {
    name: "Influencer",
    treat: "+SUBSCRIBE: Offer others advantage when they “Smash” things; your code gives 20% off.",
    gear: [
      "1d6 Scrolls of Don't You Know Who I Am?",
      "A Mic",
      "A Mike",
      "Selfie-Stick",
      "Spidersilk Covered Copy of Kobolds Ate My Baby!™",
      "1d6 Scrolls of Discount Code!",
    ],
  },
  {
    name: "Inquisi-Vor",
    treat: "+UNEXPECTED!: Take a Death Check to suddenly be where nobody expected you.",
    gear: [
      "1d6 Scrolls of Smite the Non-Believer!",
      "1d6 Scrolls of Shun the Non-Believer!",
      "1d6 Scrolls of Slay the Non-Believer!",
      "1d6 Scrolls of Sway the Non-Believer (with Hot Tongs)!",
      "Cake",
      "1d6 Scrolls of Summon Believer Beaver!",
    ],
  },
  {
    name: "Knights Who Say Grot",
    treat: "+VOR SAVE THE QUEEN!: Immune to the “ALL HAIL KING TORG!” rule.",
    gear: ["Spam", "A Herring", "A Shrubbery", "A Funny Walk", "1d6 Scrolls of polymorph™ into Newt!", "Holy Hand Grenade of Aunty Ack!"],
  },
  {
    name: "Mad Scientist",
    treat: "+SCIENCE!: Advantage to pull off the impossible by shouting “SCIENCE!” and taking a Death Check.",
    gear: ["1d6 Scrolls of Blind them with Science!", "A Little Scope", "Bunsen Burner", "Chemistry Set", "Gravity Apple", "Microscope"],
  },
  {
    name: "Mall Ninja",
    treat: "+REAL ULTIMATE POWER: Advantage when you flip out and try to kill people.",
    gear: ["1d6 Scrolls of Hide in Shadows!", "1d6 Chucking Stars", "1d6 Smoke Pellets", "Food Court Pizza", "Mall Ninja Sword", "{item}-chucks"],
  },
  {
    name: "Philosopher",
    treat: "+THINK BIG: Advantage on all EAT rolls about thinking; no Death Check for having big thoughts.",
    gear: ["PHD in Philosophy", "The bust of a dead philosopher", "A talking skull", "A big stick", "Stand-Up Philosophy Mic", "1d6 Scrolls of Existentialism!"],
  },
  {
    name: "Pirate",
    treat: "+ARRRRRR!: Advantage when talking like a pirate; may replace a Death Check with a body-part replacement instead.",
    gear: ["Eye-Patch", "Peg Limb", "Hook Limb", "Gold Doubloon", "Cutlass", "Parrot"],
  },
  {
    name: "Pumpkin Spice Kobold",
    treat: "+Pumpkin Spice: Smells delicious; no one attacks you if you don't attack first (while smiling).",
    gear: ["Candles", "1d6 Small Pumpkins", "Bag of Spices", "Warm Fleece Vest", "Coffee Mug", "Flaming Jack-O-Lantern!"],
  },
  {
    name: "Romantic",
    treat:
      "+CUPID'S ARROWS!: Take a Death Check to fall madly in like/love with a target — advantage targeting them, they have disadvantage against you.",
    gear: ["Book of Your Poetry", "Book of Actually Good Poetry", "Box of Chocolates", "Flowers", "A Boom Box", "Diaper"],
  },
  {
    name: "Royal Assassin",
    treat: "+BOUNCY: Always lands safely when jumping off something.",
    gear: ["Stabby Dagger", "Jug of Poison", "Limb-Mounted Spring-Blade", "Crossbow", "Distracting Rock", "Get Out of Jail Free card"],
  },
  {
    name: "Rules Lawyer",
    treat: "+POLYHEDRAL: Can roll any die, not required to roll d6.",
    gear: [
      "A Sharp Pencil",
      "1d6 Character Sheet(s)",
      "Appendix N",
      "An Appendix from a guy named Gary",
      "A large bag of four-sided dice",
      "Kobolds Ate My Baby!™ The Orange Book",
    ],
  },
  {
    name: "Sales Kobold",
    treat: "+BRASS BALLS: Selling something gets you a coffee; drinking it gives another turn.",
    gear: ["A Vacu-Sux Cleaner!", "Booze", "The Latest and Greatest!", "Tickets to Milton", "Leads", "A Suitcase of Holding!"],
  },
  {
    name: "Sauceror",
    treat: "+Sauce-ory!: Knows one randomly assembled spell, cast by taking a Death Check.",
    // No ordinary gear table — the spell name is assembled from three separate 2d6 rolls instead;
    // see SAUCEROR_TOPPINGS / SAUCEROR_FOODS / SAUCEROR_EMBELLISHMENTS in generate.ts.
    gear: null,
  },
  {
    name: "Tax Accountant",
    treat: "+RECYCLING!: Advantage on “I was never there”-type rolls, in a fake mafia accent.",
    gear: ["Pencils", "Broken Bottle", "Bent Iron Rod", "Death Checkbook", "Combat Abacus", "The Appropriate Forms"],
  },
  {
    name: "Tourist",
    treat: "+WHAT, WHAT?!: Can speak at anything by being loud and slow; take a Death Check to actually talk to it.",
    gear: ["Map of the “known” caves", "Sunscreen", "Backpack", "Vacation Guidebook", "Flag", "Monocle"],
  },
  {
    name: "Vanilla Kobold",
    treat: "+Tastes like kobold!: Advantage on KOBOLD rolls.",
    gear: ["{item} (Treasured Heirloom)", "{item} (Useless Junk)", "{item} (Current Obsession)", "{item} (Shiny Thing)", "{item} (Holiday Present)", "Nothing!"],
  },
  {
    name: "Veterinarian",
    treat: "+DOOLITTLE!: Speaks with critters of all types.",
    gear: ["1d6 Scrolls of Summon Chicken!", "Neck Cone", "Stethoscope", "A Pet Carrier (empty)", "A Pet Carrier (full)", "Pills"],
    companion: { label: "Pet", items: ["Rock", "Lil' Spider", "Toad", "Mouse", "Houseplant", "Tiny Kobold"] },
  },
  {
    name: "Warlock for Hire",
    treat: "+NEKROBOLDMANCY!: Raise the dead — with a dead thing and a Death Check, roll for a Random Undead Minion.",
    // No gear table at all — the only job without one; see WARLOCK_UNDEAD_* in generate.ts.
    gear: null,
  },
  {
    name: "Were-Chicken",
    treat:
      "+Cluck At The Moon!: Transform by clucking and taking a Death Check; your next Death Check is ignored, then you revert. Speaks fluent Chicken.",
    gear: ["A Dozen Eggs", "Kobold Disguise Kit", "1d6 Crescent Rolls", "Bag of Chicken Feed", "Shredded shorts", "Autographed picture of Clucky the Chicken!"],
  },
  {
    name: "Wrassler",
    treat: "+Foreign Objects!: Chairs, ladders, astrolabes and tables give advantage to BEAT rolls.",
    gear: ["1d6 Scrolls of Summon Cage Match!", "Turnbuckle", "Wrassling Oil", "A Folding Chair", "Burrito", "Giant Foam Hand"],
  },
];

/** Marker a gear string may contain, meaning "roll the universal item chart for this slot". */
export const ITEM_CHART_MARKER = "{item}";

// Sauceror's spell name is assembled from three independent 2d6 rolls (2-12 each).
export const SAUCEROR_TOPPINGS: Record<number, string> = {
  2: "Exploding", 3: "Crunchy", 4: "Sweet", 5: "Moist", 6: "Mysterious",
  7: "Spicy", 8: "Pointy", 9: "Chewy", 10: "Murderous", 11: "Sticky", 12: "Sharp",
};
export const SAUCEROR_FOODS: Record<number, string> = {
  2: "Shellfish", 3: "Pasta", 4: "Burger", 5: "Cheese", 6: "Beef",
  7: "Chicken", 8: "Noodles", 9: "Fish", 10: "Legume", 11: "Nuts", 12: "Cereal",
};
export const SAUCEROR_EMBELLISHMENTS: Record<number, string> = {
  2: "of Fire", 3: "of Invisibility", 4: "of Embiggening", 5: "Wall", 6: "of Mystery",
  7: "of Biological Distress", 8: "Meal of Doom!", 9: "of Vengeance", 10: "Swarm", 11: "Cloud", 12: "Golem",
};

// Warlock for Hire's Random Undead Minion: two independent 1d6 rolls (type, then trait).
export const WARLOCK_UNDEAD_TYPES = ["Skeleton", "Zombie", "Ghost", "Wraith", "Mummy", "Vampire"] as const;
export const WARLOCK_UNDEAD_TRAITS = [
  "wearing a Hat", "spewing Acid Breath", "wielding Weapons", "on Fire", "with Anxiety", "with Attitude",
] as const;
