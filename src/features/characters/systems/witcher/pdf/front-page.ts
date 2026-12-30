/** First page (p.326): identity, statistics, skills, the main weapon and armour. */
import { STAT_KEYS } from "../types";
import type { PdfContext } from "./context";
import { ACCENT, CONTENT_WIDTH, MUTED, PAGE, type Kit, type PageKit } from "./kit";

const LEFT = PAGE.margin;
const SKILL_ROW = 11;
/** Which statistics share a column, so that the four columns come out about equally tall. */
const SKILL_COLUMNS = [["int"], ["ref", "dex"], ["emp", "body"], ["cra", "will"]];

function header(page: PageKit, { sheet, view, name, t }: PdfContext) {
  const identity = page.frame({ x: LEFT, top: 28, width: 190, height: 94 }, t("systems.witcher.name"));
  [
    [t("sheet.name"), name],
    [t("sheet.witcher.race"), view.race],
    [t("sheet.witcher.gender"), view.gender],
    [t("sheet.witcher.age"), sheet.age],
  ].forEach(([label, value], i) => {
    page.labelled(String(label), { x: LEFT, top: identity.top + 4 + i * 18, width: 190, height: 15 }, value);
  });

  const job = page.frame({ x: LEFT, top: 126, width: 190, height: 56 }, t("sheet.witcher.profession"));
  page.field({ x: LEFT + 2, top: job.top + 2, width: 186, height: 15 }, view.profession, { size: 10 });
  const { definingSkill } = view;
  page.labelled(
    t("sheet.witcher.definingSkill"),
    { x: LEFT, top: job.top + 21, width: 190, height: 15 },
    `${definingSkill.name} (${t(`sheet.witcher.statShort.${definingSkill.stat}`)}) ${definingSkill.level}`,
    68,
  );

  const status = page.frame({ x: 222, top: 28, width: 228, height: 154 }, t("sheet.witcher.socialStatus"));
  page.field(
    { x: 224, top: status.top + 2, width: 224, height: 34 },
    `${view.socialStatus}. ${view.statusEffects}`,
    { size: 8 },
  );
  page.rule(226, status.top + 39, 220);
  page.text(t("sheet.witcher.traits"), 226, status.top + 43, { size: 7, color: MUTED, width: 220 });
  page.field(
    { x: 224, top: status.top + 52, width: 224, height: 87 },
    view.traits.map((trait) => `${trait.name}: ${trait.text}`).join("\n"),
    { size: 7.5 },
  );

  // The portrait is left for the player to draw.
  page.frame({ x: 454, top: 28, width: PAGE.width - PAGE.margin - 454, height: 154 }, t("sheet.witcher.portrait"));
}

function abilities(page: PageKit, { sheet, view, t }: PdfContext) {
  const box = page.frame({ x: LEFT, top: 188, width: 351, height: 58 }, t("sheet.witcher.abilities"));
  view.abilities.forEach(({ branch, names }, i) => {
    page.field(
      { x: LEFT + 2, top: box.top + 2 + i * 14, width: 347, height: 13 },
      `${branch}: ${names.join(", ")}`,
      { size: 7.5 },
    );
  });

  const reputation = page.frame({ x: 383, top: 188, width: 74, height: 58 }, t("sheet.witcher.reputation"));
  page.field({ x: 385, top: reputation.top + 8, width: 70, height: 26 }, sheet.reputation, { size: 16, center: true });

  const points = page.frame(
    { x: 461, top: 188, width: PAGE.width - PAGE.margin - 461, height: 58 },
    t("sheet.witcher.improvementPoints"),
  );
  page.field({ x: 463, top: points.top + 8, width: points.width - 4, height: 26 }, "", { size: 16, center: true });
}

function statistics(page: PageKit, { sheet, t }: PdfContext) {
  const width = CONTENT_WIDTH / 9;
  const stats = page.frame({ x: LEFT, top: 251, width: CONTENT_WIDTH, height: 45 }, t("sheet.witcher.stats"));
  STAT_KEYS.forEach((key, i) => {
    page.cell(t(`sheet.witcher.statShort.${key}`), { x: LEFT + i * width, top: stats.top, width, height: 32 }, sheet.stats[key]);
  });

  const { derived } = sheet;
  const items: [string, string | number][] = [
    [t("sheet.witcher.stun"), derived.stun],
    [t("sheet.witcher.run"), derived.run],
    [t("sheet.witcher.leap"), derived.leap],
    [t("stats.hp"), derived.hp],
    [t("stats.sta"), derived.sta],
    [t("sheet.witcher.encumbrance"), derived.encumbrance],
    [t("sheet.witcher.recovery"), derived.recovery],
    [t("sheet.witcher.punch"), derived.punch],
    [t("sheet.witcher.kick"), derived.kick],
  ];
  const box = page.frame({ x: LEFT, top: 299, width: CONTENT_WIDTH, height: 45 }, t("sheet.witcher.derived"));
  items.forEach(([label, value], i) => {
    page.cell(label, { x: LEFT + i * width, top: box.top, width, height: 32 }, value);
  });
}

function skills(page: PageKit, { view, t }: PdfContext) {
  const width = CONTENT_WIDTH / SKILL_COLUMNS.length;
  const box = page.frame({ x: LEFT, top: 348, width: CONTENT_WIDTH, height: 195 }, t("sheet.witcher.skills"));

  SKILL_COLUMNS.forEach((stats, column) => {
    const x = LEFT + column * width;
    const rows = stats.flatMap((stat) => {
      const group = view.skillGroups.find((entry) => entry.stat === stat)!;
      return [{ heading: t(`sheet.witcher.statName.${group.stat}`) }, ...group.skills.map((skill) => ({ skill }))];
    });

    rows.forEach((row, i) => {
      const top = box.top + 3 + i * SKILL_ROW;
      if ("heading" in row) {
        page.text(row.heading, x + 4, top + 2, { size: 7.5, bold: true, color: ACCENT, width: width - 8 });
        return;
      }
      const { name, level, inPackage } = row.skill;
      page.text(inPackage ? `${name} *` : name, x + 4, top + 2.5, { size: 7, bold: inPackage, width: width - 30 });
      page.field({ x: x + width - 24, top, width: 20, height: SKILL_ROW }, level > 0 ? level : "", {
        size: 8,
        center: true,
        multiline: false,
      });
      page.rule(x + 4, top + SKILL_ROW, width - 8);
    });
  });

  page.text(t("sheet.witcher.packageNote").replace("★", "*"), LEFT + 2, 546, { size: 6.5, color: MUTED });
}

function mainWeapon(page: PageKit, { view, t }: PdfContext) {
  const [weapon] = view.weapons;
  const box = page.frame({ x: LEFT, top: 558, width: 230, height: 190 }, t("sheet.witcher.weaponName"));
  const rows: [string, string | number][] = [
    [t("sheet.witcher.weaponName"), weapon?.name ?? ""],
    [t("sheet.witcher.accuracy"), weapon?.accuracy ?? ""],
    [t("sheet.witcher.damage"), weapon ? `${weapon.damage} (${weapon.type})` : ""],
    [t("sheet.witcher.reliability"), weapon?.reliability ?? ""],
    [t("sheet.witcher.hands"), weapon?.hands ?? ""],
    [t("sheet.witcher.range"), weapon?.range ?? ""],
    [t("sheet.witcher.effect"), weapon?.effects ?? ""],
    [t("sheet.witcher.concealment"), weapon?.conceal ?? ""],
    [t("sheet.witcher.enhancements"), weapon?.enhancements ?? ""],
    [t("sheet.witcher.weight"), weapon?.weight ?? ""],
  ];
  rows.forEach(([label, value], i) => {
    page.labelled(label, { x: LEFT, top: box.top + 3 + i * 17, width: 230, height: 15 }, value, 70);
  });
}

function armour(page: PageKit, { view, t }: PdfContext) {
  const x = 264;
  const width = PAGE.width - PAGE.margin - x;
  const box = page.frame({ x, top: 558, width, height: 190 }, t("sheet.witcher.armour"));
  page.table(
    { x, top: box.top, width },
    [
      { title: t("sheet.witcher.location"), width: 66 },
      { title: t("sheet.witcher.stoppingPower"), width: 32, center: true },
      { title: t("sheet.witcher.damageTaken"), width: 62, center: true },
      { title: t("sheet.witcher.armourPieces"), width: width - 160 },
    ],
    view.armour.map(({ location, sp, names }) => [t(`sheet.witcher.locations.${location}`), sp, "", names]),
    { count: view.armour.length, rowHeight: 21, size: 8 },
  );

  const notesTop = box.top + 14 + view.armour.length * 21;
  page.text(t("sheet.witcher.notes"), x + 4, notesTop + 4, { size: 7, color: MUTED });
  const notes = [
    `${t("sheet.witcher.stiffness")}: ${view.encumbranceValue}`,
    view.shield ? `${t("sheet.witcher.shield")}: ${view.shield.name}` : "",
  ];
  page.field({ x: x + 2, top: notesTop + 13, width: width - 4, height: 748 - notesTop - 15 }, notes.filter(Boolean).join("\n"), {
    size: 8,
    multiline: true,
  });
}

export function drawFrontPage(kit: Kit, context: PdfContext): void {
  const page = kit.newPage();
  header(page, context);
  abilities(page, context);
  statistics(page, context);
  skills(page, context);
  mainWeapon(page, context);
  armour(page, context);

  const training = page.frame({ x: LEFT, top: 754, width: CONTENT_WIDTH, height: 59 }, context.t("sheet.witcher.trainingPoints"));
  page.field({ x: LEFT + 2, top: training.top + 2, width: CONTENT_WIDTH - 4, height: training.height - 4 }, "", {
    multiline: true,
  });
}
