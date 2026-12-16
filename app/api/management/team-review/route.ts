import { NextResponse } from "next/server";
import { currentActor } from "@/lib/access";
import { canManageAccess, readFeatureSettings } from "@/lib/feature-access";
import { validReviewTemplate } from "@/lib/team-review-template";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

async function handle(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return json({ error: actor.error }, actor.status);
  try {
    const { role } = actor.profile;
    if (!canManageAccess(role) && (role !== "leader" ||
      (await readFeatureSettings(actor.admin)).policy.leader.management.mode !== "enabled")) {
      return json({ error: "Akses pengaturan evaluasi tidak tersedia." }, 403);
    }
    const table = () => actor.admin.from("team_review_templates");
    const { data, error } = await table().select("version,template").order("version", { ascending:false }).limit(1).single();
    if (error || !data || !validReviewTemplate(data.template)) throw new Error();
    if (request.method === "GET") return json({ ...data, user:actor.userId });
    if (!request.headers.get("content-type")?.startsWith("application/json")) return json({}, 415);
    const body = await request.json().catch(() => null);
    if (!validReviewTemplate(body?.template, true) || JSON.stringify(body.template).length > 180000)
      return json({ error:"Periksa kelengkapan pertanyaan dan panjang teks." }, 400);
    const conflict = () => json({ error:"Versi baru sudah tersimpan. Salin perubahan Anda sebelum memuat ulang halaman." }, 409);
    if (body.version !== data.version) return conflict();
    const version = data.version + 1;
    const saved = await table().insert({ version, template:body.template, created_by:actor.userId });
    if (saved.error?.code === "23505") return conflict();
    if (saved.error) throw saved.error;
    return json({ version });
  } catch {
    return json({ error:"Tidak dapat mengakses kuesioner. Coba lagi." }, 503);
  }
}
export const GET = handle;
export const POST = handle;
