import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { loadRoute, request } from "./route-harness.ts";

const fixture = (role: string | null, rpc: () => Promise<unknown>) =>
  loadRoute("app/api/management/user-activity/route.ts", {
    "@/lib/access": { currentActor: async () => role
      ? { profile: { role }, admin: { rpc } }
      : { error: "Authentication is required.", status: 401 } }
  });

test("only supervisors, partners and admins can read user activity", async () => {
  for (const role of [null, "staff", "leader", "supervisor", "partner", "admin"]) {
    let calls = 0;
    const route = fixture(role, async () => { calls++; return { data: [] }; });
    const response = await route.GET(request());
    const allowed = role === "supervisor" || role === "partner" || role === "admin";
    assert.equal(response.status, role === null ? 401 : allowed ? 200 : 403);
    assert.equal(calls, allowed ? 1 : 0);
    assert.equal(response.headers["Cache-Control"], "private, no-store");
  }
});

test("activity separates Last Seen from work and does not expose sign-in or extra RPC fields", async () => {
  const record = { name: "Staff A", role: "staff", team: "Tax Team", lastSeenAt: "2026-12-14T04:00:00Z",
    lastWorkAt: null, workKind: null };
  const route = fixture("supervisor", async (name?: string) => {
    assert.equal(name, "management_user_activity");
    return { data: [{ ...record, email: "private@example.test", taskTitle: "Private task", lastSignInAt: "2026-10-01T00:00:00Z" }] };
  });
  const response = await route.GET(request());
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(JSON.stringify(response.body.staff)), [record]);
  assert.ok(Date.parse(response.body.checkedAt));
});

test("a database failure is not reported as zero activity", async () => {
  const route = fixture("supervisor", async () => ({ data: null, error: { message: "private database details" } }));
  const response = await route.GET(request());
  assert.equal(response.status, 503);
  assert.equal(response.body.error, "User activity could not be loaded.");
  assert.equal(response.body.staff, undefined);
});

test("Management keeps the User Activity entry and live reads behind the manager gate", () => {
  const html = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
  assert.match(html, /WorkspaceFeatures\.manager\(\) \? `<button[^\n]+data-management-tab="activity"/);
  assert.match(html, /function mountUserActivity\(\)[\s\S]*?if \(!root \|\| !window\.WorkspaceFeatures\.manager\(\)\) return;/);
  assert.match(html, /appFetch\("\/api\/management\/user-activity", \{ cache: "no-store" \}\)/);
});

test("the panel loads once, displays WITA work and visits separately, and sorts without refetching", async () => {
  const html = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
  const start = html.indexOf("    const userActivity =");
  const end = html.indexOf("    function startDashboardPresence()", start);
  const dom = new JSDOM(`<section data-user-activity><h3 id="user-activity-title">User Activity</h3>
    <select data-user-activity-sort><option value="seen">Recent</option><option value="oldest">Oldest work</option></select>
    <button data-user-activity-refresh>Refresh</button><p data-user-activity-status></p><div data-user-activity-results></div>
    </section>`, { runScripts: "outside-only" });
  try {
    const w = dom.window as any;
    let reads = 0;
    w.WorkspaceFeatures = { manager: () => true };
    w.appFetch = async () => {
      reads++;
      return { ok: true, json: async () => ({ checkedAt: "2026-12-14T01:00:00Z", staff: [
        { name: "<Staff A>", lastSeenAt: "2026-12-14T01:00:00Z", lastWorkAt: "2026-12-14T00:15:00Z", workKind: "task_completed" },
        { name: "Staff B", lastSeenAt: "2026-12-14T00:30:00Z", lastWorkAt: null, workKind: null }
      ] }) };
    };
    w.eval(`const IS_OFFLINE_DEMO = false; const uiLabel = value => value;
      const escapeHtml = value => String(value).replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      const escapeAttr = escapeHtml; const safeHtml = value => value;
      ${html.slice(start, end)} window.mount = mountUserActivity;`);
    w.mount();
    await new Promise(resolve => setImmediate(resolve));
    const first = () => w.document.querySelector("tbody tr");
    assert.equal(first().querySelector("th").textContent, "<Staff A>");
    assert.match(first().textContent, /09:00[\s\S]*08:15[\s\S]*Task completed/);
    const sort = w.document.querySelector("[data-user-activity-sort]");
    sort.value = "oldest";
    sort.dispatchEvent(new w.Event("change"));
    assert.match(first().textContent, /Staff B[\s\S]*Not recorded/);
    assert.equal(reads, 1);
    w.document.querySelector("[data-user-activity-refresh]").click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(reads, 2);
  } finally {
    dom.window.close();
  }
});
