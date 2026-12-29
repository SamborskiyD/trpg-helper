import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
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
  const locale = await getLocale();
  const t = await getTranslations("characters");
  const systems = await getTranslations("systems");
  const name = character.name || t("unnamed");

  return (
    <>
      <PageHeader
        actions={
          <>
            <ButtonLink href={`/characters/${character.id}/export?lang=${locale}`} variant="secondary">
              {t("exportPdf")}
            </ButtonLink>
            <DeleteCharacterButton id={character.id} />
          </>
        }
        eyebrow={<Link href={`/?system=${character.system}`}>← {systems(`${character.system}.name`)}</Link>}
        title={t("sheetTitle")}
      />
      <CharacterSheetView
        name={name}
        portraitAction={
          meta.hasPortrait ? (
            <PortraitPanel
              characterId={character.id}
              limit={PORTRAITS_PER_CHARACTER}
              name={name}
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
