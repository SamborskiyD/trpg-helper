import { parseMausritterSheet } from "../../systems/mausritter/schema";
import type { SystemId } from "../../systems/meta";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui";
import { MausritterSheet } from "../MausritterSheet";

/**
 * Renders the right sheet layout for a system. `sheet` is `null` for the empty
 * state and is validated before rendering, since it comes from stored JSON.
 */
export function CharacterSheetView({
  system,
  sheet,
  name,
  nameSlot,
  portraitUrl,
  portraitAction,
}: {
  system: SystemId;
  sheet: unknown;
  name?: string;
  nameSlot?: ReactNode;
  portraitUrl?: string | null;
  portraitAction?: ReactNode;
}) {
  switch (system) {
    case "mausritter": {
      if (sheet === null) return <MausritterSheet name={name} nameSlot={nameSlot} sheet={null} />;
      const parsed = parseMausritterSheet(sheet);
      if (!parsed) {
        return <Alert tone="error">This character sheet is damaged and can&apos;t be displayed.</Alert>;
      }
      return (
        <MausritterSheet
          name={name}
          nameSlot={nameSlot}
          portraitAction={portraitAction}
          portraitUrl={portraitUrl}
          sheet={parsed}
        />
      );
    }
  }
}
