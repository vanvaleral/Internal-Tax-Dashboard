import { NextResponse } from "next/server";
import { currentActor } from "@/lib/access";
import { canManageRestrictedReviews } from "@/lib/feature-access";
import { readAllPages } from "@/lib/read-all-pages";
import { validReviewTemplate } from "@/lib/team-review-template";
import { parseReviewResponse, personalResult, reviewCriterionApplies, teamRecognition, uuid, type Member } from "@/lib/team-review-cycle";

const json = (body: unknown, status = 200) => NextResponse.json(body, {status,headers:{"Cache-Control":"private, no-store"}});
type Actor = Exclude<Awaited<ReturnType<typeof currentActor>>, {error:string}>;
const forbidden = () => json({error:"Evaluasi tidak tersedia untuk akun ini."},403);

async function cycleFor(actor: Actor, id: string) {
  const {data,error} = await actor.admin.from("team_review_cycles").select("*").eq("id",id).is("archived_at",null).maybeSingle();
  if (error) throw error;
  if (!data || data.sample && data.owner_id !== actor.profile.id) return null;
  return data;
}
async function config(actor: Actor, version: number, short: boolean) {
  const {data,error} = await actor.admin.from("team_review_templates").select("template").eq("version",version).single();
  if (error || !validReviewTemplate(data?.template,true)) throw new Error("Template unavailable");
  const {criteria,categories,scale,prompts} = data.template;
  return {criteria:short ? criteria.filter((row: {short:boolean}) => row.short) : criteria,categories,scale,prompts};
}
function members(actor: Actor, id: string, responses: boolean) {
  const columns = "staff_id,name,submitted_at,reviewed_at,review_role" + (responses ? ",response,feedback" : "");
  return readAllPages((from,to) => actor.admin.from("team_review_members").select(columns,{count:"exact"})
    .eq("cycle_id",id).order("staff_id").range(from,to));
}

export async function GET(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return json({error:actor.error},actor.status);
  const url = new URL(request.url), id = url.searchParams.get("id");
  const manage = url.searchParams.get("manage") === "1";
  if (manage && !canManageRestrictedReviews(actor.profile.role)) return forbidden();
  try {
    if (manage && !id) {
      const {data,error} = await actor.admin.from("team_review_cycles").select("id,title,state,sample,template_version")
        .is("archived_at",null)
        .or("sample.eq.false,owner_id.eq." + actor.profile.id).order("created_at",{ascending:false}).limit(100);
      if (error) throw error;
      return json({cycles:data,user:actor.userId});
    }
    if (!uuid(id)) return json({error:"Tautan evaluasi tidak valid."},400);
    const cycle = await cycleFor(actor,id);
    if (!cycle) return forbidden();
    if (!manage) {
      const {data,error} = await actor.admin.from("team_review_members").select("staff_id").eq("cycle_id",id)
        .eq("staff_id",actor.profile.id).maybeSingle();
      if (error) throw error;
      if (!data) return forbidden();
    }
    const template = await config(actor,cycle.template_version,cycle.short);
    const roster = await members(actor,id,cycle.state !== "open" && (manage || cycle.state === "published"));
    const detail = { id, title:cycle.title, state:cycle.state, sample:cycle.sample };
    const user = actor.userId;
    const resultFor = (row: any, reviewer = false) => ({
      ...personalResult(roster as Member[],row.staff_id,template.criteria.length,reviewer),
      role:row.review_role
    });
    const expectations = manage && cycle.state !== "open"
      ? roster.map(row => row.response?.team[2]?.trim()).filter((value): value is string => Boolean(value)).sort() : [];
    if (manage) return json({cycle:detail,template,user,roster:roster.map(row => ({
      id:row.staff_id,name:row.name,submitted:!!row.submitted_at,reviewed:!!row.reviewed_at,
      requiresReview:!cycle.sample || row.staff_id === cycle.owner_id,
      ...(cycle.state !== "open" ? { result:resultFor(row,true) } : {})
    })),expectations:expectations.length >= 3 || cycle.sample ? expectations : [],
    recognition:cycle.state === "open" ? [] : teamRecognition(roster as Member[],template.categories.length)});
    if (cycle.state === "published") return json({cycle:detail,template,user,
      result:resultFor(roster.find(row => row.staff_id === actor.profile.id)),
      recognition:teamRecognition(roster as Member[],template.categories.length)});
    return json({cycle:detail,template,user, self:actor.profile.id,
      submitted:!!roster.find(row => row.staff_id === actor.profile.id)?.submitted_at,
      roster:roster.map(row => ({id:row.staff_id,name:row.name,role:row.review_role}))});
  } catch {
    return json({error:"Evaluasi tidak dapat dimuat. Periksa konfigurasi atau coba lagi."},503);
  }
}

export async function POST(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return json({error:actor.error},actor.status);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({error:"JSON required."},415);
  const raw = await request.text();
  if (raw.length > 1_200_000) return json({error:"Jawaban terlalu panjang."},413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({error:"Invalid JSON."},400); }
  const {action,id} = body ?? {};
  if (!["create","cancel","close","advice","publish","submit","archive"].includes(action)) return json({error:"Tindakan tidak valid."},400);
  if (action !== "submit" && !canManageRestrictedReviews(actor.profile.role)) return forbidden();
  if (action !== "create" && !uuid(id)) return json({error:"Tautan evaluasi tidak valid."},400);
  let payload: object = {};
  try {
    if (action === "create") {
      if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 160 ||
        !Number.isSafeInteger(body.version) || typeof body.sample !== "boolean" || typeof body.short !== "boolean" ||
        (!body.sample && body.confirmLive !== true)) return json({error:"Periksa judul dan konfirmasi evaluasi."},400);
      await config(actor,body.version,body.short);
      payload = {title:body.title.trim(),version:body.version,sample:body.sample,short:body.short};
    } else if (action === "advice") {
      const {staffId,strengths,development,advice} = body;
      if (!uuid(staffId) || ![strengths,development,advice].every(value => typeof value === "string" && value.length <= 1200))
        return json({error:"Periksa isi rangkuman pribadi."},400);
      payload = {staffId,strengths:strengths.trim(),development:development.trim(),advice:advice.trim()};
    } else if (action === "submit") {
      const cycle = await cycleFor(actor,id);
      if (!cycle) return forbidden();
      const roster = await members(actor,id,false);
      if (!roster.some(row => row.staff_id === actor.profile.id)) return forbidden();
      const template = await config(actor,cycle.template_version,cycle.short);
      const roles = new Map(roster.map(row => [row.staff_id,row.review_role]));
      const parsed = parseReviewResponse(body.response,roster.map(row => row.staff_id),actor.profile.id,template.criteria.length,template.categories.length,{
        expectation:template.prompts.length === 6,
        applies:(staffId,i) => reviewCriterionApplies(template.criteria[i].audience,roles.get(staffId) ?? null)
      });
      if (!parsed) return json({error:"Periksa kelengkapan dan nilai jawaban."},400);
      payload = parsed;
    } else if (action === "publish" && body.confirm !== true) {
      return json({error:"Konfirmasi rilis hasil terlebih dahulu."},400);
    }
    const {data,error} = action === "archive"
      ? await actor.admin.rpc("archive_team_review",{p_actor:actor.profile.id,p_cycle:id})
      : await actor.admin.rpc("change_team_review",{p_actor:actor.profile.id,p_action:action,p_cycle:action === "create" ? null : id,p_payload:payload});
    if (error?.code === "42501") return forbidden();
    if (error?.code === "23505") return json({error:"Masih ada evaluasi tim yang belum dirilis."},409);
    if (error?.code === "22023") return json({error:error.message},409);
    if (error) throw error;
    return json({id:data});
  } catch {
    return json({error:"Perubahan tidak tersimpan. Periksa konfigurasi atau coba lagi."},503);
  }
}
