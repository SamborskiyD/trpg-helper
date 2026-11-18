"use server";

import { createClient } from "@/lib/supabase/server";
import { toCharacterExport } from "@/features/characters/systems/mausritter/export";
import { generateMausritterStats } from "@/features/characters/systems/mausritter/generate";
import { buildMausritterLorePrompt } from "@/features/characters/systems/mausritter/lore-prompt";

export type GenerationResult =
  | {
      ok: true;
      characterId: string;
      stats: ReturnType<typeof generateMausritterStats>;
      lorePrompt: string;
      exportJson: ReturnType<typeof toCharacterExport>;
    }
  | { ok: false; error: string };

export async function generateMausritterDraft(): Promise<GenerationResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    console.error("Could not verify the current user", authError);
    return {
      ok: false,
      error: "Не вдалося перевірити обліковий запис. Увійди знову й повтори спробу.",
    };
  }

  if (!user) {
    return {
      ok: false,
      error: "Щоб зберегти персонажа, спочатку увійди через Supabase.",
    };
  }

  const stats = generateMausritterStats();
  const exportJson = toCharacterExport(stats);

  const { data: characterId, error: saveError } = await supabase.rpc(
    "create_character_sheet",
    {
      p_system_type: "mausritter",
      p_stats_json: stats,
      p_export_json: exportJson,
    },
  );

  if (saveError) {
    if (saveError.message.includes("generation_limit_reached")) {
      return {
        ok: false,
        error: "Ліміт генерацій вичерпано. Спробуй пізніше.",
      };
    }

    console.error("Could not save generated character", saveError);
    return {
      ok: false,
      error: "Не вдалося зберегти аркуш. Перевір налаштування Supabase.",
    };
  }

  if (typeof characterId !== "string") {
    console.error("Character save returned no identifier", characterId);
    return {
      ok: false,
      error: "Аркуш збережено некоректно. Перевір налаштування бази даних.",
    };
  }

  return {
    ok: true,
    characterId,
    stats,
    lorePrompt: buildMausritterLorePrompt(stats),
    exportJson,
  };
}
