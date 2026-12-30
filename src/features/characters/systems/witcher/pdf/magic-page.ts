/** Third page (p.328): signs, spells and invocations, hexes and rituals. */
import type { PdfContext } from "./context";
import { CONTENT_WIDTH, PAGE, type Kit, type PageKit } from "./kit";

const LEFT = PAGE.margin;

function spells(page: PageKit, { view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 28, width: CONTENT_WIDTH, height: 307 }, t("sheet.witcher.magic"));
  page.table(
    { x: LEFT, top: box.top, width: CONTENT_WIDTH },
    [
      { title: t("sheet.witcher.magicName"), width: 100 },
      { title: t("sheet.witcher.cost"), width: 36, center: true },
      { title: t("sheet.witcher.effect"), width: 275 },
      { title: t("sheet.witcher.range"), width: 60 },
      { title: t("sheet.witcher.duration"), width: CONTENT_WIDTH - 471 },
    ],
    view.spells.map((s) => [s.name, s.cost, s.effect, s.range, s.duration]),
    { count: 10, rowHeight: 28, size: 8 },
  );
}

function reserves(page: PageKit, { sheet, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 341, width: CONTENT_WIDTH, height: 56 }, t("sheet.witcher.vigor"));
  const top = box.top + 4;
  page.labelled(t("sheet.witcher.vigor"), { x: LEFT, top, width: 110, height: 15 }, sheet.vigor);
  page.labelled(`${t("stats.sta")}: ${t("sheet.witcher.remaining")}`, { x: 142, top, width: 190, height: 15 }, sheet.derived.sta, 95);
  page.labelled(t("sheet.witcher.spent"), { x: 336, top, width: PAGE.width - PAGE.margin - 336, height: 15 }, "");
  const second = top + 19;
  page.labelled(t("sheet.witcher.focusItem"), { x: LEFT, top: second, width: 200, height: 15 }, "", 80);
  page.labelled(t("sheet.witcher.vigorModifier"), { x: 232, top: second, width: 120, height: 15 }, "", 80);
  page.labelled(t("sheet.witcher.notes"), { x: 356, top: second, width: PAGE.width - PAGE.margin - 356, height: 15 }, "", 45);
}

function hexes(page: PageKit, { view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 403, width: CONTENT_WIDTH, height: 187 }, t("sheet.witcher.hexes"));
  page.table(
    { x: LEFT, top: box.top, width: CONTENT_WIDTH },
    [
      { title: t("sheet.witcher.magicName"), width: 100 },
      { title: t("sheet.witcher.cost"), width: 36, center: true },
      { title: t("sheet.witcher.effect"), width: 180 },
      { title: t("sheet.witcher.lifting"), width: CONTENT_WIDTH - 316 },
    ],
    view.hexes.map((h) => [h.name, h.cost, h.effect, h.lifting]),
    { count: 4, rowHeight: 40, size: 8 },
  );
}

function rituals(page: PageKit, { view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 596, width: CONTENT_WIDTH, height: 211 }, t("sheet.witcher.rituals"));
  page.table(
    { x: LEFT, top: box.top, width: CONTENT_WIDTH },
    [
      { title: t("sheet.witcher.magicName"), width: 82 },
      { title: t("sheet.witcher.cost"), width: 30, center: true },
      { title: t("sheet.witcher.effect"), width: 160 },
      { title: t("sheet.witcher.time"), width: 55 },
      { title: t("sheet.witcher.dc"), width: 30, center: true },
      { title: t("sheet.witcher.duration"), width: 58 },
      { title: t("sheet.witcher.ingredients"), width: CONTENT_WIDTH - 415 },
    ],
    view.rituals.map((r) => [r.name, r.cost, r.effect, r.time, r.dc, r.duration, r.ingredients]),
    { count: 4, rowHeight: 46, size: 8 },
  );
}

export function drawMagicPage(kit: Kit, context: PdfContext): void {
  const page = kit.newPage();
  spells(page, context);
  reserves(page, context);
  hexes(page, context);
  rituals(page, context);
}
