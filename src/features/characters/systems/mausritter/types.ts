/** Full Mausritter character sheet as stored in `character_sheets.stats_json`. */
export type MausritterSheet = {
  system: "mausritter";
  attributes: { str: number; dex: number; wil: number };
  hp: number;
  pips: number;
  background: { name: string; items: string[] };
  /** Extra background granted when the highest attribute is 9 or less. */
  extraBackground: { name: string; items: string[] } | null;
  weapon: { name: string; kind: string; damage: string };
  /** Always Torches and Rations, plus ammunition for ranged weapons. */
  gear: string[];
  birthsign: { sign: string; disposition: string };
  coat: { color: string; pattern: string };
  detail: string;
};
