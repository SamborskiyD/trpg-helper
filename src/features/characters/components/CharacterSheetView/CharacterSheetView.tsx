import { parseMausritterSheet } from "../../systems/mausritter/schema";
import { localizeMausritter } from "../../systems/mausritter/localize";
import { parseKoboldsSheet } from "../../systems/kobolds-ate-my-baby/schema";
import { localizeKobolds } from "../../systems/kobolds-ate-my-baby/localize";
import { parseCallOfCthulhuSheet } from "../../systems/call-of-cthulhu/schema";
import { localizeCallOfCthulhu } from "../../systems/call-of-cthulhu/localize";
import { parseWitcherSheet } from "../../systems/witcher/schema";
import { localizeWitcher } from "../../systems/witcher/localize";
import type { SystemId } from "../../systems/meta";
import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert } from "@/components/ui";
import { CallOfCthulhuSheet } from "../CallOfCthulhuSheet";
import { KoboldsSheet } from "../KoboldsSheet";
import { MausritterSheet } from "../MausritterSheet";
import { WitcherSheet } from "../WitcherSheet";
import styles from "./CharacterSheetView.module.css";

/**
 * Renders the right sheet layout for a system. `sheet` is `null` for the empty
 * state and is validated before rendering, since it comes from stored JSON.
 */
function SheetView({
  system,
  sheet,
  name,
  nameSlot,
  portraitAction,
}: {
  system: SystemId;
  sheet: unknown;
  name?: string;
  nameSlot?: ReactNode;
  portraitAction?: ReactNode;
}) {
  const locale = useLocale();
  const t = useTranslations("sheet");
  const damaged = <Alert tone="error">{t("damaged")}</Alert>;

  switch (system) {
    case "mausritter": {
      if (sheet === null) {
        return <MausritterSheet inventory={null} name={name} nameSlot={nameSlot} sheet={null} />;
      }
      const parsed = parseMausritterSheet(sheet);
      if (!parsed) return damaged;
      const localized = localizeMausritter(parsed, locale);
      return (
        <MausritterSheet
          inventory={localized.inventory}
          name={name}
          nameSlot={nameSlot}
          portraitAction={portraitAction}
          sheet={localized.sheet}
        />
      );
    }
    case "kobolds-ate-my-baby": {
      if (sheet === null) return <KoboldsSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseKoboldsSheet(sheet);
      if (!parsed) return damaged;
      return <KoboldsSheet name={name} nameSlot={nameSlot} sheet={localizeKobolds(parsed, locale)} />;
    }
    case "call-of-cthulhu": {
      if (sheet === null) return <CallOfCthulhuSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseCallOfCthulhuSheet(sheet);
      if (!parsed) return damaged;
      return <CallOfCthulhuSheet name={name} nameSlot={nameSlot} sheet={localizeCallOfCthulhu(parsed, locale)} />;
    }
    case "witcher": {
      if (sheet === null) return <WitcherSheet data={null} name={name} nameSlot={nameSlot} />;
      const parsed = parseWitcherSheet(sheet);
      if (!parsed) return damaged;
      return (
        <WitcherSheet data={{ sheet: parsed, view: localizeWitcher(parsed, locale) }} name={name} nameSlot={nameSlot} />
      );
    }
  }
}

/** The right sheet layout for a system, laid on a paper surface tinted with the system's colour. */
export function CharacterSheetView(props: Parameters<typeof SheetView>[0]) {
  return (
    <div className={styles.paper} data-system={props.system}>
      <SheetView {...props} />
    </div>
  );
}
