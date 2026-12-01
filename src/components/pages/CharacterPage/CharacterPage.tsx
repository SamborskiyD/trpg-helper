import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { ButtonLink, Loading, PageHeader } from "@/components/ui";
import {
  CharacterSheetView,
  DeleteCharacterButton,
  PortraitPanel,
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
        actions={
          <>
            <ButtonLink href={`/characters/${character.id}/export`} variant="secondary">
              Export PDF
            </ButtonLink>
            <DeleteCharacterButton id={character.id} />
          </>
        }
        eyebrow={<Link href={`/?system=${character.system}`}>← {meta.name}</Link>}
        title="Character sheet"
      />
      <CharacterSheetView
        name={character.name || "Unnamed character"}
        portraitAction={
          meta.hasPortrait ? (
            <PortraitPanel
              characterId={character.id}
              limit={PORTRAITS_PER_CHARACTER}
              name={character.name || "Unnamed character"}
              portraitUrl={character.portraitUrl}
              used={portraitsUsed}
            />
          ) : undefined
        }
        sheet={character.sheet}
        system={character.system}
      />
    </>
  );
}
