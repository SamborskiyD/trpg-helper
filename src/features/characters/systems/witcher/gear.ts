/** Starting gear, money and the traveller's kit (p.38-46, p.71). */
import { DECOCTIONS, ELIXIRS, OILS, TRAVEL_KIT, WEAPONS } from "./data/equipment";
import type { Profession } from "./data/professions";
import { pickSome, type Rng } from "./dice";
import type { Formula, Item, ProfessionName } from "./types";

/** The same item from two sources becomes one line. */
export function stack(items: Item[]): Item[] {
  return items.reduce<Item[]>((list, item) => {
    const known = list.some((other) => other.name === item.name);
    return known
      ? list.map((other) => (other.name === item.name ? { ...other, quantity: other.quantity + item.quantity } : other))
      : [...list, item];
  }, []);
}

/** Being taught a formula twice adds nothing. */
export function knownOnce(formulae: Formula[]): Formula[] {
  return formulae.filter((formula, i) => formulae.findIndex((other) => other.name === formula.name) === i);
}

/** A new witcher leaves the keep with two elixir, two oil and one decoction formula (p.39). */
function witcherFormulae(rng: Rng): Formula[] {
  const of = (kind: Formula["kind"], names: string[], count: number): Formula[] =>
    pickSome(names, count, rng).map((name) => ({ kind, name }));
  return [...of("Elixir", ELIXIRS, 2), ...of("Oil", OILS, 2), ...of("Decoction", DECOCTIONS, 1)];
}

export function professionGear(name: ProfessionName, profession: Profession, rng: Rng): { gear: Item[]; formulae: Formula[] } {
  const chosen = pickSome(profession.gear.from, profession.gear.pick, rng);
  // Both kinds of crossbow come with bolts (p.40, p.46).
  const bolts = chosen.some((item) => item.name === "Crossbow") ? [{ name: "Crossbow bolt", quantity: 20 }] : [];
  return {
    gear: [...(profession.extraGear ?? []), ...chosen, ...bolts],
    formulae: name === "Witcher" ? witcherFormulae(rng) : [],
  };
}

/** Buys what a traveller usually carries, as far as the money goes. */
export function buyTravelKit(owned: Item[], crowns: number): { gear: Item[]; crowns: number } {
  const has = (name: string) => owned.some((item) => item.name === name);
  const armed = owned.some((item) => Object.hasOwn(WEAPONS, item.name));

  return TRAVEL_KIT.reduce(
    (cart, { name, quantity, price }) => {
      const needed = name === "Dagger" ? !armed : !has(name);
      return needed && cart.crowns >= price
        ? { gear: [...cart.gear, { name, quantity }], crowns: cart.crowns - price }
        : cart;
    },
    { gear: owned, crowns },
  );
}
