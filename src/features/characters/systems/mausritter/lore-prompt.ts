import type { MausritterStats } from "./generate";

export function buildMausritterLorePrompt(stats: MausritterStats): string {
  return [
    "Створи коротку, атмосферну передісторію персонажа Mausritter українською.",
    "Числа нижче є правилами й фактами: не змінюй їх і не виводь нові механічні характеристики.",
    'Відповідай лише JSON-об’єктом форми {"backstory":"..."}.',
    `STR=${stats.strength}; DEX=${stats.dexterity}; WIL=${stats.will}; HP=${stats.hp}.`,
    "Не додавай здібностей, предметів чи правил, яких немає у вхідних даних.",
  ].join("\n");
}
