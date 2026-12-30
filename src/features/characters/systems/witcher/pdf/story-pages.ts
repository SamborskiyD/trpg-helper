/**
 * Last pages (p.329): style, childhood and the life path. A long life runs on to further pages.
 */
import type { PdfContext } from "./context";
import {
  BOTTOM,
  CONTENT_WIDTH,
  MUTED,
  PAGE,
  TITLE_HEIGHT,
  lineCount,
  textHeight,
  type Box,
  type Kit,
  type PageKit,
} from "./kit";

const LEFT = PAGE.margin;
const LABEL_WIDTH = 100;
const SIZE = 8;

type Row = { label: string; value: string };
type Section = { title: string; rows: Row[] };
type Placed = Row & { height: number };

function styleAndNotes(page: PageKit, { view, t }: PdfContext) {
  const style = page.frame({ x: LEFT, top: 28, width: 300, height: 130 }, t("sheet.witcher.style"));
  view.style.forEach(({ key, value }, i) => {
    page.labelled(t(`sheet.witcher.styleKeys.${key}`), { x: LEFT, top: style.top + 2 + i * 16, width: 300, height: 14 }, value, 90);
  });

  const x = 334;
  const width = PAGE.width - PAGE.margin - x;
  const notes = page.frame({ x, top: 28, width, height: 130 }, t("sheet.witcher.campaignNotes"));
  page.field({ x: x + 2, top: notes.top + 2, width: width - 4, height: notes.height - 4 }, "", { multiline: true });
}

/** Lays titled two-column sections down the page, starting new pages as they fill up. */
function flow(kit: Kit, first: PageKit, start: number, sections: Section[]) {
  const measured = (row: Row): Placed => ({
    ...row,
    height: Math.max(15, textHeight(lineCount(kit.regular, row.value, SIZE, CONTENT_WIDTH - LABEL_WIDTH - 6), SIZE) + 4),
  });

  let page = first;
  let top = start;

  sections.forEach(({ title, rows }) => {
    let pending = rows.map(measured);

    while (pending.length > 0) {
      const room = BOTTOM - top - TITLE_HEIGHT;
      // Take rows while they fit; a fresh page always takes at least one.
      let used = 0;
      let count = 0;
      while (count < pending.length && used + pending[count].height <= room) used += pending[count++].height;

      if (count === 0) {
        page = kit.newPage();
        top = PAGE.margin;
        continue;
      }

      const box: Box = { x: LEFT, top, width: CONTENT_WIDTH, height: TITLE_HEIGHT + used };
      const inner = page.frame(box, title);
      let rowTop = inner.top;
      for (const row of pending.slice(0, count)) {
        page.text(row.label, LEFT + 4, rowTop + 6, { size: 7, color: MUTED, width: LABEL_WIDTH - 6 });
        page.field({ x: LEFT + LABEL_WIDTH, top: rowTop + 1, width: CONTENT_WIDTH - LABEL_WIDTH - 2, height: row.height - 2 }, row.value, {
          size: SIZE,
          multiline: true,
        });
        rowTop += row.height;
        page.rule(LEFT, rowTop, CONTENT_WIDTH);
      }

      pending = pending.slice(count);
      top = rowTop + 6;
    }
  });
}

export function drawStoryPages(kit: Kit, context: PdfContext): void {
  const { view, t } = context;
  const page = kit.newPage();
  styleAndNotes(page, context);

  flow(kit, page, 164, [
    { title: t("sheet.witcher.childhood"), rows: view.childhood.map(({ label, value }) => ({ label, value })) },
    {
      title: t("sheet.witcher.lifePath"),
      rows: view.lifePath.flatMap(({ decade, entries }) =>
        entries.map(({ title, text }, i) => ({
          label: i === 0 ? t("sheet.witcher.decade", { decade }) : "",
          value: `${title}. ${text}`,
        })),
      ),
    },
  ]);
}
