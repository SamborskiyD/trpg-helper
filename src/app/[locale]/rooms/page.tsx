import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlayRoomPage } from "@/components/pages";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("rooms") };
}

export default PlayRoomPage;
