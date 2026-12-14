import { NextResponse } from "next/server";
import { currentActor } from "@/lib/access";
import { canManageAccess } from "@/lib/feature-access";

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return json({ error: actor.error }, actor.status);
  if (!canManageAccess(actor.profile.role)) return json({ error: "Only managers can view user activity." }, 403);
  try {
    const { data, error } = await actor.admin.rpc("management_user_activity");
    if (error || !Array.isArray(data)) return json({ error: "User activity could not be loaded." }, 503);
    const staff = data.map(({ name, role, team, lastSeenAt, lastWorkAt, workKind }) =>
      ({ name, role, team, lastSeenAt: lastSeenAt ?? null, lastWorkAt, workKind }));
    return json({ staff, checkedAt: new Date().toISOString() });
  } catch {
    return json({ error: "User activity could not be loaded." }, 503);
  }
}
