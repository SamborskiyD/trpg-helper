import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/widgets";
import { ButtonLink, EmptyState, Loading, PageHeader } from "@/components/ui";
import { CharacterCard, SystemSelect } from "@/features/characters/components";
import { listCharacters } from "@/features/characters/queries";
import { parseSystemId } from "@/features/characters/systems/meta";
import styles from "./HomePage.module.css";

type SearchParams = Promise<{ system?: string | string[] }>;

export function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const t = useTranslations("characters");

  return (
    <AppShell>
      <Suspense fallback={<Loading>{t("loading")}</Loading>}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function HomeContent({ searchParams }: { searchParams: SearchParams }) {
  const system = parseSystemId((await searchParams).system);
  const characters = await listCharacters(system);
  const t = await getTranslations("characters");
  const systems = await getTranslations("systems");
  const name = systems(`${system}.name`);
  const addHref = `/characters/new?system=${system}`;

  return (
    <div data-system={system}>
      <PageHeader title={t("title")} />
      <SystemSelect value={system} />

      <div className={styles.toolbar}>
        <div>
          <h2 className={styles.listTitle}>{name}</h2>
          <p className={styles.tagline}>
            {t("summary", { tagline: systems(`${system}.tagline`), count: characters.length })}
          </p>
        </div>
        {characters.length > 0 ? <ButtonLink href={addHref}>{t("new")}</ButtonLink> : null}
      </div>

      {characters.length === 0 ? (
        <EmptyState
          action={<ButtonLink href={addHref}>{t("rollFirst")}</ButtonLink>}
          title={t("emptyTitle", { system: name })}
        >
          {t("emptyText")}
        </EmptyState>
      ) : (
        <ul className={styles.grid}>
          {characters.map((character) => (
            <li key={character.id}>
              <CharacterCard character={character} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
