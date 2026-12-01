import { parseMausritterSheet } from "../../systems/mausritter/schema";
import { parseKoboldsSheet } from "../../systems/kobolds-ate-my-baby/schema";
import { parseCallOfCthulhuSheet } from "../../systems/call-of-cthulhu/schema";
import type { SystemId } from "../../systems/meta";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui";
import { CallOfCthulhuSheet } from "../CallOfCthulhuSheet";
import { KoboldsSheet } from "../KoboldsSheet";
import { MausritterSheet } from "../MausritterSheet";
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
  switch (system) {
    case "mausritter": {
      if (sheet === null) return <MausritterSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseMausritterSheet(sheet);
      if (!parsed) {
        return <Alert tone="error">This character sheet is damaged and can&apos;t be displayed.</Alert>;
      }
      return <MausritterSheet name={name} nameSlot={nameSlot} portraitAction={portraitAction} sheet={parsed} />;
    }
    case "kobolds-ate-my-baby": {
      if (sheet === null) return <KoboldsSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseKoboldsSheet(sheet);
      if (!parsed) {
        return <Alert tone="error">This character sheet is damaged and can&apos;t be displayed.</Alert>;
      }
      return <KoboldsSheet name={name} nameSlot={nameSlot} sheet={parsed} />;
    }
    case "call-of-cthulhu": {
      if (sheet === null) return <CallOfCthulhuSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseCallOfCthulhuSheet(sheet);
      if (!parsed) {
        return <Alert tone="error">This character sheet is damaged and can&apos;t be displayed.</Alert>;
      }
      return <CallOfCthulhuSheet name={name} nameSlot={nameSlot} sheet={parsed} />;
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
