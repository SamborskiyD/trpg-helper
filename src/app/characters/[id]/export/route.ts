import { NextResponse } from "next/server";
import { PORTRAIT_BUCKET } from "@/features/characters/portraits";
import { characterIdSchema } from "@/features/characters/schemas";
import { buildCharacterPdf } from "@/features/characters/systems/pdf";
import { isSystemId } from "@/features/characters/systems/meta";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { translatorFor } from "@/i18n/translator";
import { requireUser } from "@/lib/supabase/authed";

/** A file name stem: the letters and digits of `name` that pass `disallowed`, joined by dashes. */
function slug(name: string, disallowed: RegExp): string {
  return name.replace(disallowed, "-").replace(/^-+|-+$/g, "").toLowerCase() || "character";
}

/**
 * Downloads a printable character sheet PDF for one of the signed-in user's own characters, in
 * the language given as `?lang=`.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = new URL(request.url).searchParams.get("lang");
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const t = translatorFor(locale);
  const notFound = () => NextResponse.json({ error: t("errors.characterNotFound") }, { status: 404 });

  if (!(await characterIdSchema.isValid(id))) return notFound();

  const { supabase, user } = await requireUser(`/characters/${id}`);

  const { data: row, error } = await supabase
    .from("character_sheets")
    .select("name, system_type, stats_json, avatar_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !row || !isSystemId(row.system_type)) return notFound();

  const name = row.name || t("pdf.unnamedCharacter");
  const portraitUrl = row.avatar_path
    ? supabase.storage.from(PORTRAIT_BUCKET).getPublicUrl(row.avatar_path).data.publicUrl
    : null;
  const pdfBytes = await buildCharacterPdf(row.system_type, name, row.stats_json, portraitUrl, locale);
  if (!pdfBytes) {
    return NextResponse.json({ error: t("pdf.unavailable") }, { status: 400 });
  }

  // Headers are ASCII; `filename*` carries names in other alphabets, `filename` is the fallback.
  const asciiName = `${slug(name, /[^a-z0-9]+/gi)}-${row.system_type}.pdf`;
  const fullName = `${slug(name, /[^\p{L}\p{N}]+/gu)}-${row.system_type}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fullName)}`,
      "Cache-Control": "no-store",
    },
  });
}
