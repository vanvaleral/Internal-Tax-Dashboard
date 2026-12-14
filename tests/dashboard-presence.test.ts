import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { loadRoute, request } from "./route-harness.ts";

test("presence uses only the authenticated user's profile, including for non-managers", async () => {
  let sent: unknown;
  const route = loadRoute("app/api/workspace/presence/route.ts", {
    "@/lib/access": { currentActor: async () => ({
      profile: { id: "real-profile", role: "staff" },
      admin: { rpc: async (name: string, args: unknown) => { sent = [name, args]; return { error: null }; } }
    }) }
  });
  const result = await route.POST(request({ profileId: "someone-else", lastSeenAt: "arbitrary-value" }));
  assert.equal(result.status, 204);
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), ["record_dashboard_presence", { p_profile_id: "real-profile" }]);
});

test("unauthenticated or inactive accounts never reach the presence writer", async () => {
  for (const status of [401, 403]) {
    const route = loadRoute("app/api/workspace/presence/route.ts", {
      "@/lib/access": { currentActor: async () => ({ error: "No active access", status }) }
    });
    assert.equal((await route.POST(request())).status, status);
  }
});

test("presence records a foreground visit and trusted interactions, not idle time or background events", () => {
  const html = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
  const start = html.indexOf("    function startDashboardPresence()");
  const end = html.indexOf("    const monthlyLeadership =", start);
  let now = 1000;
  let initial: () => void = () => {};
  const events = new Map<string, (event?: object) => void>();
  const document = { visibilityState: "hidden", addEventListener: (name: string, fn: () => void) => events.set(name, fn) };
  const navigator = { onLine: true };
  const calls: unknown[][] = [];
  runInNewContext(html.slice(start, end) + "\nstartDashboardPresence();", {
    Date: { now: () => now }, document, navigator, window: {
      addEventListener: (name: string, fn: () => void) => events.set(name, fn),
      setTimeout: (fn: () => void) => { initial = fn; }
    },
    appFetch: async (...args: unknown[]) => { calls.push(args); }
  });
  initial();
  assert.equal(calls.length, 0);
  document.visibilityState = "visible";
  events.get("visibilitychange")!();
  assert.equal(calls.length, 1);
  events.get("pointerdown")!({ isTrusted: true });
  assert.equal(calls.length, 1);
  now += 300_000;
  events.get("keydown")!({ isTrusted: true, repeat: true });
  events.get("pointerdown")!({ isTrusted: false });
  assert.equal(calls.length, 1);
  navigator.onLine = false;
  events.get("focus")!();
  assert.equal(calls.length, 1);
  navigator.onLine = true;
  events.get("keydown")!({ isTrusted: true });
  assert.equal(calls.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(calls[1])),
    ["/api/workspace/presence", { method: "POST", keepalive: true }, "", { trackUpdate: false }]);
});
