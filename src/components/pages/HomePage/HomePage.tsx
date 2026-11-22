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
    <>
      <PageHeader actions={<SystemSelect value={system} />} title="Your characters" />

      <div className={styles.toolbar}>
        <h2 className={styles.listTitle}>
          {meta.name}
          <span className={styles.count}>{characters.length}</span>
        </h2>
        <ButtonLink href={addHref}>Add</ButtonLink>
      </div>

      {characters.length === 0 ? (
        <EmptyState
          action={<ButtonLink href={addHref}>Create your first mouse</ButtonLink>}
          title="No characters yet"
        >
          Roll up a {meta.name} character and it will show up here.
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
    </>
  );
}
