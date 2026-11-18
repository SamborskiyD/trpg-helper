"use client";

import { useState } from "react";
import { generateMausritterDraft } from "@/app/actions/generate-character";
import type { GenerationResult } from "@/app/actions/generate-character";

const statLabels = [
  { key: "strength", label: "Сила" },
  { key: "dexterity", label: "Спритність" },
  { key: "will", label: "Воля" },
  { key: "hp", label: "HP" },
] as const;

export function CharacterGenerator() {
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    setIsGenerating(true);
    setResult(null);

    try {
      setResult(await generateMausritterDraft());
    } catch (error: unknown) {
      setResult({
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося створити персонажа. Спробуй ще раз.",
      });
    } finally {
      setIsGenerating(false);
    }
  }

  function downloadExport() {
    if (!result?.ok) {
      return;
    }

    const blob = new Blob([JSON.stringify(result.exportJson, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mausritter-${result.characterId}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const stats = result?.ok ? result.stats : null;

  return (
    <div className="generator-panel">
      <div className="generator-panel-head">
        <h3>{stats ? "Персонажа створено" : "Новий мишачий герой"}</h3>
        <span className="sheet-stamp">АРКУШ ПЕРСОНАЖА</span>
      </div>

      <div aria-live="polite" className="stat-grid" aria-label="Характеристики">
        {statLabels.map(({ key, label }) => (
          <div className="stat-cell" key={key}>
            <span>{label}</span>
            <strong>{stats?.[key] ?? "—"}</strong>
          </div>
        ))}
      </div>

      <div className="generator-actions">
        <button
          className="generate-button"
          disabled={isGenerating}
          onClick={handleGenerate}
          type="button"
        >
          <span aria-hidden="true" className="button-mark">
            {isGenerating ? "…" : "✳"}
          </span>
          {isGenerating ? "Кидаємо кубики…" : "Створити персонажа"}
        </button>
        <button
          className="download-button"
          disabled={!result?.ok}
          onClick={downloadExport}
          type="button"
        >
          Завантажити JSON
        </button>
      </div>

      <p
        className="generator-message"
        data-error={result && !result.ok ? "true" : undefined}
        role={result && !result.ok ? "alert" : "status"}
      >
        {result?.ok
          ? "Аркуш збережено. JSON готовий до подальшого експорту у Foundry VTT."
          : result?.error ??
            "Потрібен вхід через Supabase. Додай змінні середовища й налаштуй автентифікацію."}
      </p>

      {result?.ok && (
        <details className="lore-prompt">
          <summary>Переглянути prompt для передісторії</summary>
          <pre>{result.lorePrompt}</pre>
        </details>
      )}
    </div>
  );
}
