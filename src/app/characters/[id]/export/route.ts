import { NextResponse } from "next/server";
import { PORTRAIT_BUCKET } from "@/features/characters/portraits";
import { characterIdSchema } from "@/features/characters/schemas";
import { buildCharacterPdf } from "@/features/characters/systems/pdf";
import { isSystemId } from "@/features/characters/systems/meta";
import { requireUser } from "@/lib/supabase/authed";

/** Downloads a printable character sheet PDF for one of the signed-in user's own characters. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await characterIdSchema.isValid(id))) {
    return NextResponse.json({ error: "Character not found." }, { status: 404 });
  }

  const { supabase, user } = await requireUser(`/characters/${id}`);

  const { data: row, error } = await supabase
    .from("character_sheets")
    .select("name, system_type, stats_json, avatar_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !row || !isSystemId(row.system_type)) {
    return NextResponse.json({ error: "Character not found." }, { status: 404 });
  }

  const name = row.name || "Unnamed character";
  const portraitUrl = row.avatar_path
    ? supabase.storage.from(PORTRAIT_BUCKET).getPublicUrl(row.avatar_path).data.publicUrl
    : null;
  const pdfBytes = await buildCharacterPdf(row.system_type, name, row.stats_json, portraitUrl);
  if (!pdfBytes) {
    return NextResponse.json({ error: "Export isn't available for this system yet." }, { status: 400 });
  }

  const safeName = name.replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "character";

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}-${row.system_type}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
