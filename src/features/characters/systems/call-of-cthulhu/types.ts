/** Full Call of Cthulhu 7th Edition investigator sheet as stored in `character_sheets.stats_json`. */
export type CallOfCthulhuSheet = {
  system: "call-of-cthulhu";
  age: number;
  gender: "male" | "female";
  characteristics: {
    str: number;
    con: number;
    siz: number;
    dex: number;
    app: number;
    int: number;
    pow: number;
    edu: number;
  };
  luck: number;
  derived: {
    hp: number;
    mp: number;
    san: number;
    /** e.g. "+1D4", "-1", "None" */
    damageBonus: string;
    build: number;
    move: number;
  };
  occupation: { name: string; creditRating: number };
  /** Skill name -> final percentage (base chance plus any occupation/personal interest points). */
  skills: Record<string, number>;
  backstory: {
    description: string;
    ideology: string;
    significantPeopleWho: string;
    significantPeopleWhy: string;
    meaningfulLocation: string;
    treasuredPossession: string;
    trait: string;
    /** Which of the six backstory entries above is this investigator's key connection. */
    keyConnection: "description" | "ideology" | "significantPerson" | "meaningfulLocation" | "treasuredPossession" | "trait";
  };
};
