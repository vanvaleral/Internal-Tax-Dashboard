import { NextResponse } from "next/server";
import { currentActor } from "@/lib/access";
import { canManageAccess } from "@/lib/feature-access";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const eventKey = /^(?:task|completion|step|follow_up|case|case_workflow|operation|claim|claim_print|client_import|allocation):[a-f\d-]{1,40}$/i;
const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
const categories = new Set(["all", "my_work", "cases", "operations", "clients"]);
const pageSize = 50;

export async function GET(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return json({ error: actor.error }, actor.status);
  if (!canManageAccess(actor.profile.role)) return json({ error: "Only managers can view user activity." }, 403);
  try {
    const params = new URL(request.url).searchParams;
    if (params.has("staff")) {
      const staff = params.get("staff") || "";
      const category = params.get("category") ?? "all";
      const beforeAt = params.get("beforeAt");
      const beforeKey = params.get("beforeKey");
      if (!uuid.test(staff) || !categories.has(category) || (beforeAt === null) !== (beforeKey === null) ||
        (beforeAt !== null && (!timestamp.test(beforeAt) || !Number.isFinite(Date.parse(beforeAt)))) ||
        (beforeKey !== null && !eventKey.test(beforeKey))) {
        return json({ error: "Invalid activity history filter." }, 400);
      }
      const { data, error } = await actor.admin.rpc("management_user_activity_history", {
        p_staff_id: staff, p_category: category, p_before_at: beforeAt, p_before_key: beforeKey
      });
      if (error || !Array.isArray(data)) return json({ error: "Activity history could not be loaded." }, 503);
      const page = data.slice(0, pageSize);
      const last = page.at(-1);
      return json({
        events: page.map(({ at, category, kind }) => ({ at, category, kind })),
        next: data.length > pageSize && last ? { at: last.at, key: last.event_key } : null
      });
    }
    const { data, error } = await actor.admin.rpc("management_user_activity");
    if (error || !Array.isArray(data)) return json({ error: "User activity could not be loaded." }, 503);
    const staff = data.map(({ staffId, name, role, team, lastSeenAt, lastWorkAt, workKind }) =>
      ({ ...(typeof staffId === "string" && uuid.test(staffId) ? { staffId } : {}), name, role, team, lastSeenAt: lastSeenAt ?? null, lastWorkAt, workKind }));
    return json({ staff, checkedAt: new Date().toISOString() });
  } catch {
    return json({ error: "User activity could not be loaded." }, 503);
  }
}
