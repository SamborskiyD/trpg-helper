/** Second page (p.327): all weapons, the shield, gear, money and components. */
import type { PdfContext } from "./context";
import { CONTENT_WIDTH, MUTED, PAGE, type Kit, type PageKit } from "./kit";

const LEFT = PAGE.margin;
const RIGHT = 344;
const RIGHT_WIDTH = PAGE.width - PAGE.margin - RIGHT;

function weapons(page: PageKit, { view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 28, width: CONTENT_WIDTH, height: 127 }, t("sheet.witcher.weapons"));
  page.table(
    { x: LEFT, top: box.top, width: CONTENT_WIDTH },
    [
      { title: t("sheet.witcher.weaponName"), width: 112 },
      { title: t("sheet.witcher.accuracy"), width: 34, center: true },
      { title: t("sheet.witcher.damage"), width: 50, center: true },
      { title: t("sheet.witcher.reliability"), width: 36, center: true },
      { title: t("sheet.witcher.hands"), width: 25, center: true },
      { title: t("sheet.witcher.range"), width: 42, center: true },
      { title: t("sheet.witcher.effect"), width: 110 },
      { title: t("sheet.witcher.concealment"), width: 66 },
      { title: t("sheet.witcher.enhancements"), width: 37, center: true },
      { title: t("sheet.witcher.weight"), width: CONTENT_WIDTH - 512, center: true },
    ],
    view.weapons.map((w) => [
      w.quantity > 1 ? `${w.name} ×${w.quantity}` : w.name,
      w.accuracy,
      `${w.damage} (${w.type})`,
      w.reliability,
      w.hands,
      w.range,
      w.effects,
      w.conceal,
      w.enhancements,
      w.weight,
    ]),
    { count: 5, rowHeight: 20, size: 8 },
  );
}

function shield(page: PageKit, { view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 161, width: CONTENT_WIDTH, height: 50 }, t("sheet.witcher.shield"));
  const top = box.top + 3;
  page.labelled(t("sheet.witcher.item"), { x: LEFT, top, width: 200, height: 15 }, view.shield?.name ?? "");
  page.labelled(t("sheet.witcher.reliability"), { x: 232, top, width: 100, height: 15 }, view.shield?.reliability ?? "");
  page.labelled(t("sheet.witcher.damageTaken"), { x: 336, top, width: 110, height: 15 }, "", 65);
  page.labelled(t("sheet.witcher.inHand"), { x: 450, top, width: PAGE.width - PAGE.margin - 450, height: 15 }, "");
  page.labelled(t("sheet.witcher.notes"), { x: LEFT, top: top + 17, width: CONTENT_WIDTH, height: 15 }, "");
}

function gear(page: PageKit, { view, t }: PdfContext) {
  const width = RIGHT - LEFT - 6;
  const box = page.frame({ x: LEFT, top: 217, width, height: 597 }, t("sheet.witcher.gear"));
  page.table(
    { x: LEFT, top: box.top, width },
    [
      { title: t("sheet.witcher.item"), width: width - 82 },
      { title: t("sheet.witcher.quantity"), width: 36, center: true },
      { title: t("sheet.witcher.weight"), width: 46, center: true },
    ],
    view.gear.map(({ name, quantity, weight }) => [name, quantity, weight ?? ""]),
    { count: 30, rowHeight: 19, size: 8.5 },
  );
}

function side(page: PageKit, { sheet, view, t }: PdfContext) {
  const load = page.frame({ x: RIGHT, top: 217, width: RIGHT_WIDTH, height: 66 }, t("sheet.witcher.encumbrance"));
  page.labelled(
    t("sheet.witcher.totalWeight"),
    { x: RIGHT, top: load.top + 4, width: RIGHT_WIDTH, height: 15 },
    `${view.totalWeight} / ${sheet.derived.encumbrance}`,
    80,
  );
  page.labelled(t("sheet.witcher.penalties"), { x: RIGHT, top: load.top + 24, width: RIGHT_WIDTH, height: 15 }, "", 80);

  const money = page.frame({ x: RIGHT, top: 289, width: RIGHT_WIDTH, height: 90 }, t("sheet.witcher.crowns"));
  page.field({ x: RIGHT + 2, top: money.top + 2, width: RIGHT_WIDTH - 4, height: 22 }, sheet.crowns, { size: 14 });
  page.text(t("sheet.witcher.valuables"), RIGHT + 4, money.top + 28, { size: 7, color: MUTED });
  page.field({ x: RIGHT + 2, top: money.top + 36, width: RIGHT_WIDTH - 4, height: 38 }, "", { multiline: true });

  const recipes = page.frame({ x: RIGHT, top: 385, width: RIGHT_WIDTH, height: 122 }, t("sheet.witcher.formulae"));
  page.field({ x: RIGHT + 2, top: recipes.top + 2, width: RIGHT_WIDTH - 4, height: 104 }, view.formulae.join("\n"), {
    size: 8,
    multiline: true,
  });

  const parts = page.frame({ x: RIGHT, top: 513, width: RIGHT_WIDTH, height: 300 }, t("sheet.witcher.components"));
  page.table(
    { x: RIGHT, top: parts.top, width: RIGHT_WIDTH },
    [
      { title: t("sheet.witcher.item"), width: RIGHT_WIDTH - 46 },
      { title: t("sheet.witcher.weight"), width: 46, center: true },
    ],
    [],
    { count: 15, rowHeight: 18 },
  );
}

export function drawGearPage(kit: Kit, context: PdfContext): void {
  const page = kit.newPage();
  weapons(page, context);
  shield(page, context);
  gear(page, context);
  side(page, context);
}
