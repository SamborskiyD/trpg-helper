import type { Locale } from "@/i18n/config";
import { parseMausritterSheet } from "./mausritter/schema";
import { localizeMausritter } from "./mausritter/localize";
import { parseKoboldsSheet } from "./kobolds-ate-my-baby/schema";
import { localizeKobolds } from "./kobolds-ate-my-baby/localize";
import { parseCallOfCthulhuSheet } from "./call-of-cthulhu/schema";
import { localizeCallOfCthulhu } from "./call-of-cthulhu/localize";
import { parseWitcherSheet } from "./witcher/schema";
import { localizeWitcher } from "./witcher/localize";
import type { SystemId } from "./meta";

export type StatKey = "str" | "dex" | "wil" | "hp" | "role" | "flavor" | "san" | "luck" | "sta" | "crowns";

export type CharacterSummary = {
  subtitle: string;
  stats: { key: StatKey; value: number | string }[];
};

/**
 * Short card summary of a stored sheet, with values in `locale` (labels are keys in the `stats`
 * messages). Returns null if the stored JSON is not valid.
 */
export function summarizeSheet(system: SystemId, sheet: unknown, locale: Locale): CharacterSummary | null {
  switch (system) {
    case "mausritter": {
      const parsed = parseMausritterSheet(sheet);
      if (!parsed) return null;
      const s = localizeMausritter(parsed, locale).sheet;
      return {
        subtitle: s.background.name,
        stats: [
          { key: "str", value: s.attributes.str },
          { key: "dex", value: s.attributes.dex },
          { key: "wil", value: s.attributes.wil },
          { key: "hp", value: s.hp },
        ],
      };
    }
    case "kobolds-ate-my-baby": {
      const parsed = parseKoboldsSheet(sheet);
      if (!parsed) return null;
      const s = localizeKobolds(parsed, locale);
      return {
        subtitle: s.job.name,
        stats: [
          { key: "role", value: s.role.name },
          { key: "flavor", value: s.flavor.name },
        ],
      };
    }
    case "call-of-cthulhu": {
      const parsed = parseCallOfCthulhuSheet(sheet);
      if (!parsed) return null;
      const s = localizeCallOfCthulhu(parsed, locale);
      return {
        subtitle: s.occupation.name,
        stats: [
          { key: "san", value: s.derived.san },
          { key: "hp", value: s.derived.hp },
          { key: "luck", value: s.luck },
        ],
      };
    }
    case "witcher": {
      const parsed = parseWitcherSheet(sheet);
      if (!parsed) return null;
      const view = localizeWitcher(parsed, locale);
      return {
        // A witcher by race can only be a witcher by profession: say it once.
        subtitle: parsed.race === "Witcher" ? view.profession : `${view.race} · ${view.profession}`,
        stats: [
          { key: "hp", value: parsed.derived.hp },
          { key: "sta", value: parsed.derived.sta },
          { key: "crowns", value: parsed.crowns },
        ],
      };
    }
  }
}
