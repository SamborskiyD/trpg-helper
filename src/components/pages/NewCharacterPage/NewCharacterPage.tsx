import { Suspense } from "react";
import { AppShell } from "@/components/widgets";
import { Loading } from "@/components/ui";
import { NewCharacterEditor } from "@/features/characters/components";
import { parseSystemId } from "@/features/characters/systems/meta";

type SearchParams = Promise<{ system?: string | string[] }>;

export function NewCharacterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AppShell>
      <Suspense fallback={<Loading />}>
        <NewCharacterContent searchParams={searchParams} />
      </Suspense>
    </AppShell>
  );
}

async function NewCharacterContent({ searchParams }: { searchParams: SearchParams }) {
  const system = parseSystemId((await searchParams).system);
  return <NewCharacterEditor system={system} />;
}
