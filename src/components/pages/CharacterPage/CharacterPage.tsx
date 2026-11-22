import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { Loading, PageHeader } from "@/components/ui";
import {
  CharacterSheetView,
  DeleteCharacterButton,
  PortraitGenerator,
} from "@/features/characters/components";
import { getCharacter, getPortraitUsage } from "@/features/characters/queries";
import { PORTRAITS_PER_CHARACTER } from "@/features/characters/portraits";
import { characterIdSchema } from "@/features/characters/schemas";
import { SYSTEMS } from "@/features/characters/systems/meta";

type Params = Promise<{ id: string }>;

export function CharacterPage({ params }: { params: Params }) {
  return (
    <AppShell>
      <Suspense fallback={<Loading />}>
        <CharacterContent params={params} />
      </Suspense>
    </AppShell>
  );
}

async function CharacterContent({ params }: { params: Params }) {
  const { id } = await params;
  if (!(await characterIdSchema.isValid(id))) notFound();

  const character = await getCharacter(id);
  if (!character) notFound();

  const meta = SYSTEMS[character.system];
  const portraitsUsed = await getPortraitUsage(character.id);

  return (
    <>
      <PageHeader
        actions={<DeleteCharacterButton id={character.id} />}
        eyebrow={<Link href={`/?system=${character.system}`}>← {meta.name}</Link>}
        title="Character sheet"
      />
      <CharacterSheetView
        name={character.name || "Unnamed mouse"}
        portraitAction={
          <PortraitGenerator
            characterId={character.id}
            hasPortrait={Boolean(character.portraitUrl)}
            limit={PORTRAITS_PER_CHARACTER}
            used={portraitsUsed}
          />
        }
        portraitUrl={character.portraitUrl}
        sheet={character.sheet}
        system={character.system}
      />
    </>
  );
}
