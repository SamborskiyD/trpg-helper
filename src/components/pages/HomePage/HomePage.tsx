import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { ButtonLink, EmptyState, Loading, PageHeader } from "@/components/ui";
import { CharacterCard, SystemSelect } from "@/features/characters/components";
import { listCharacters } from "@/features/characters/queries";
import { parseSystemId, SYSTEMS } from "@/features/characters/systems/meta";
import styles from "./HomePage.module.css";

type SearchParams = Promise<{ system?: string | string[] }>;

export function HomePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AppShell>
      <Suspense fallback={<Loading>Loading your characters…</Loading>}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function HomeContent({ searchParams }: { searchParams: SearchParams }) {
  const system = parseSystemId((await searchParams).system);
  const meta = SYSTEMS[system];
  const characters = await listCharacters(system);
  const addHref = `/characters/new?system=${system}`;

  return (
    <div data-system={system}>
      <PageHeader title="Your characters" />
      <SystemSelect value={system} />

      <div className={styles.toolbar}>
        <div>
          <h2 className={styles.listTitle}>{meta.name}</h2>
          <p className={styles.tagline}>
            {meta.tagline}. {characters.length} saved {characters.length === 1 ? "character" : "characters"}.
          </p>
        </div>
        {characters.length > 0 ? <ButtonLink href={addHref}>New character</ButtonLink> : null}
      </div>

      {characters.length === 0 ? (
        <EmptyState
          action={<ButtonLink href={addHref}>Roll your first character</ButtonLink>}
          title={`No ${meta.name} characters yet`}
        >
          Roll one up in a few seconds. It will be saved here, ready to export or bring to a room.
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
