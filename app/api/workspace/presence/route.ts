import { NextResponse } from "next/server";
import { currentActor } from "@/lib/access";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  const actor = await currentActor(request);
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status, headers });
  try {
    const { error } = await actor.admin.rpc("record_dashboard_presence", { p_profile_id: actor.profile.id });
    if (!error) return new Response(null, { status: 204, headers });
  } catch {
    // Presence is best-effort and must not block the workspace.
  }
  return NextResponse.json({ error: "Last Seen could not be updated." }, { status: 503, headers });
}
