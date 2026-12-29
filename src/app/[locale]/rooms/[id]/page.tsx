import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RoomPage } from "@/components/pages";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("room") };
}

export default RoomPage;
