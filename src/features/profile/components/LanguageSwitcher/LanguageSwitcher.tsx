"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert, Card, CardText, CardTitle, Dropdown } from "@/components/ui";
import { LOCALE_NAMES, LOCALES } from "@/i18n/config";
import { updateLocale } from "../../actions";

const OPTIONS = LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] }));

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("profile");
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function change(next: string) {
    if (pending) return;
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await updateLocale(next);
        if (!result.ok) {
          setFailed(true);
          return;
        }
        // A full load, so every cached and prefetched page is replaced with the new language.
        window.location.reload();
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <Card aria-busy={pending || undefined} aria-labelledby="language-title">
      <CardTitle id="language-title">{t("languageTitle")}</CardTitle>
      <CardText>{t("languageText")}</CardText>
      <Dropdown label={t("languageLabel")} onChange={change} options={OPTIONS} value={locale} />
      {failed ? <Alert tone="error">{t("languageFailed")}</Alert> : null}
    </Card>
  );
}
