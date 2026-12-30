import type { translatorFor } from "@/i18n/translator";
import type { WitcherView } from "../localize";
import type { WitcherSheet } from "../types";

/** What every page draws from: numbers from the sheet, words from the view, labels from `t`. */
export type PdfContext = {
  sheet: WitcherSheet;
  view: WitcherView;
  name: string;
  t: ReturnType<typeof translatorFor>;
};
