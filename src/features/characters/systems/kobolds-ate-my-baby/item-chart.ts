/**
 * The universal LEFT PAW chart (book p.88-94): every Kobold rolls d666 on this regardless of job —
 * die 1 picks a category, die 2 a type within it, die 3 a "style" column, the same six styles in
 * every category.
 */

const STYLE_KEYS = ["big", "little", "spicy", "weird", "magic", "danger"] as const;
type StyleKey = (typeof STYLE_KEYS)[number];
type TypeRow = Record<StyleKey, string>;
type ItemCategory = { name: string; types: readonly TypeRow[] };

export const ITEM_CHART: readonly ItemCategory[] = [
  {
    name: "Foodstuffs",
    types: [
      { big: "Large Bone", little: "d6 Mice", spicy: "Spice Rack", weird: "d6 Burgers", magic: "Unicorn Horn", danger: "Rat Poison!" },
      { big: "d6 Potatoes", little: "6d6 Sugar Cubes", spicy: "d6 Spicy Peppers", weird: "Herb", magic: "d6 Invisible Carrots", danger: "Venus Fly Trap!" },
      { big: "Cheese Wheel", little: "String Cheese", spicy: "Strong Bleu Cheese", weird: "Cheese Knife", magic: "Milk", danger: "Very Sharp Cheddar!" },
      { big: "Beer", little: "Tequila", spicy: "Molotov", weird: "Strange Vintage", magic: "Scotch", danger: "Bleach!" },
      { big: "Loaf of Bread", little: "d6 Tacos", spicy: "Crackers", weird: "d6 Pretzels", magic: "Cupcake", danger: "Cake!" },
      { big: "Black Cat", little: "d6 Pigeons", spicy: "Chicken", weird: "Psychic Brussel Sprouts", magic: "Vampire Bat", danger: "Lobster!" },
    ],
  },
  {
    name: "Weapons",
    types: [
      { big: "Big Sword", little: "Dagger", spicy: "Scimitar", weird: "Kopesh", magic: "Dancing Sword", danger: "Chainsaw!" },
      { big: "Butcher Knife", little: "Fork", spicy: "Large Spoon", weird: "Measuring Cups", magic: "Cauldron", danger: "Frying Pan!" },
      { big: "Big Stick", little: "Mace", spicy: "Thong", weird: "Baseball Bat", magic: "War Hamster", danger: "Iron Poker!" },
      { big: "Chop Sticks", little: "Spear", spicy: "9-foot pole", weird: "Jar of Pickles", magic: "Javelin", danger: "Stilts!" },
      { big: "Steak Knife", little: "Butter Knife", spicy: "Throwing Knife", weird: "Swiss Army Knife", magic: "Talking Dagger", danger: "Box of Cool Knives!" },
      { big: "Powder Keg", little: "Matches", spicy: "d6 Dynamite", weird: "Flame Thrower!", magic: "Necklace of Fireballs", danger: "Cannon!" },
    ],
  },
  {
    name: "Recycled Gear",
    types: [
      { big: "Wizard Staff", little: "Pointy Stick", spicy: "Wand of Salt and Pepper", weird: "Immovable Rod!", magic: "Wand of Magic Missiles!", danger: "Accursed Wand!" },
      { big: "d6 Spikes", little: "d6 Feet of Rope", spicy: "Dental Floss", weird: "Step Ladder", magic: "Spider Amulet!", danger: "Hammer!" },
      { big: "Lock", little: "Keys", spicy: "Black Cape", weird: "Change Purse", magic: "Ring of Invisibility", danger: "Black Mask!" },
      { big: "Lantern", little: "d6 Torches", spicy: "Hot Sauce", weird: "Ring of Feathers", magic: "Glowing Mace", danger: "Flaming Sword!" },
      { big: "Saw", little: "Wrench", spicy: "Plunger", weird: "Abacus", magic: "Telescope", danger: "Screw Driver!" },
      { big: "Stew Pot", little: "Colander", spicy: "Spatula", weird: "Mortar and Pestle", magic: "Cup of Endless Water!", danger: "Cheese Grater!" },
    ],
  },
  {
    name: "Garbage",
    types: [
      { big: "Skeleton", little: "Dead Rat", spicy: "Deadly Fungus", weird: "Empty Bottle", magic: "Talking Skull", danger: "Sharp Bones" },
      { big: "Dragon Scale", little: "Fruit Rinds", spicy: "Pepper Pot", weird: "Broken Mirror", magic: "Used Material", danger: "d6 Coals!" },
      { big: "Tree Limb", little: "Bag of Teeth", spicy: "Bag of Glass!", weird: "Eggshells", magic: "d6 Scrolls", danger: "d6 Shivs!" },
      { big: "Ladle", little: "Teaspoon", spicy: "Shrimp Fork", weird: "Teacup", magic: "Unseen Servant", danger: "Coffee Pot!" },
      { big: "Helmet", little: "Black T-shirt", spicy: "Spiked Glove", weird: "Fedora", magic: "Sneakers", danger: "Trench Coat" },
      { big: "Wedding Ring", little: "Nail File", spicy: "d6 Oysters", weird: "Cult Robes!", magic: "Black Lettuce", danger: "Cursed Hat!" },
    ],
  },
  {
    name: "Treasures",
    types: [
      { big: "Flying Carpet", little: "1 Scroll", spicy: "d6 Cigars", weird: "1 Scroll d6 Times", magic: "d6 Scrolls", danger: "The OGL!" },
      { big: "d6 Healing Potions", little: "Potion of Water Breathing", spicy: "Potion of Dragon Breath", weird: "Potion of Bubbles", magic: "d6 Random Potions", danger: "Deadly Acid!" },
      { big: "Shield", little: "Loincloth", spicy: "Bikini", weird: "Fishbowl", magic: "Valkyrie Helm", danger: "Barrel" },
      { big: "Huge Skull", little: "Bag of Treats", spicy: "A giant Fang", weird: "Fur Coat", magic: "A Beehive", danger: "Hunter's Trap!" },
      { big: "Big Book", little: "Glass Bottles", spicy: "Melty Candles", weird: "A Frog", magic: "A Pipe", danger: "A Pointy Hat" },
      { big: "Jean Jacket", little: "Guitar", spicy: "d6 Vinyl Records", weird: "Magic Tome", magic: "A Fire Imp", danger: "Devil's Pitchfork!" },
    ],
  },
  {
    name: "McGuffins",
    types: [
      { big: "Marble Statue", little: "Egg McGuffin", spicy: "Steamy Book!", weird: "Crayons", magic: "Magic Painting", danger: "Medusa Head!" },
      { big: "Gold Coins", little: "Copper Pot", spicy: "Sausage McGuffin", weird: "Crypt Currency", magic: "Bag of Holding!", danger: "d6 Gems" },
      { big: "Math Sword!", little: "Dagger of Flying!", spicy: "Vorpal McGuffin", weird: "Spear of Density!", magic: "Vorpal Snicker Snacker!", danger: "Bag of d4s!" },
      { big: "Sun Glasses!", little: "Leather Jacket", spicy: "3 Magic Beans!", weird: "Glaive", magic: "Tabriz Action Figure", danger: "Cheese McGuffin" },
      { big: "Friendships we made along the way", little: "200 XP", spicy: "A Love Interest in Canada", weird: "Kobolds Ate My Baby!™", magic: "Golden Arches!", danger: "Lycan-thropy!" },
      { big: "Giant McGuffin", little: "The Ring of Power!", spicy: "Tentacles!", weird: "Also, Tentacles!", magic: "Stick of Bad!", danger: "Satan!" },
    ],
  },
];

export type ItemChartRng = (sides: number) => number;

/** Rolls d666 on the universal chart: category, then type within it, then style column. */
export function rollItemChart(rng: ItemChartRng): string {
  const category = ITEM_CHART[rng(6) - 1];
  const type = category.types[rng(6) - 1];
  const style = STYLE_KEYS[rng(6) - 1];
  return type[style];
}
