import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { loadRoute, request } from "./route-harness.ts";

const fixture = (role: string | null, rpc: (name: string, params?: Record<string, unknown>) => Promise<unknown>) =>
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

test("history is manager-only, filters by staff, and pages without exposing notes", async () => {
  const staff = "00000000-0000-4000-8000-000000000123";
  const at = "2026-12-14T04:00:00.123456+00:00";
  const query = `?staff=${staff}&category=my_work&beforeAt=${encodeURIComponent(at)}&beforeKey=operation:100`;
  const denied = fixture("leader", async () => assert.fail("Role check must run before querying history"));
  assert.equal((await denied.GET(request({}, query))).status, 403);
  const route = fixture("supervisor", async (name, params) => {
    assert.equal(name, "management_user_activity_history");
    assert.equal(params?.p_staff_id, staff);
    assert.equal(params?.p_category, "my_work");
    assert.equal(params?.p_before_at, at);
    assert.equal(params?.p_before_key, "operation:100");
    return { data: Array.from({ length:51 }, (_, i) => ({ at, event_key:`operation:${99-i}`, category:"my_work", kind:"task_created", notes:"private" })) };
  });
  assert.equal((await route.GET(request({}, "?staff=invalid"))).status, 400);
  assert.equal((await route.GET(request({}, `?staff=${staff}&beforeKey=task:1`))).status, 400);
  const response = await route.GET(request({}, query));
  assert.equal(response.status, 200);
  assert.equal(response.body.events.length, 50);
  assert.equal(response.body.next.key, "operation:50");
  assert.equal(response.body.events[0].notes, undefined);
  assert.equal(response.body.events[0].event_key, undefined);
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
    <button data-user-activity-refresh>Refresh</button><p data-user-activity-status></p><div data-user-activity-results></div><div data-user-activity-history></div>
    </section>`, { runScripts: "outside-only" });
  try {
    const w = dom.window as any;
    let reads = 0;
    const staffId = "00000000-0000-4000-8000-000000000123";
    const historyReads: string[] = [];
    w.WorkspaceFeatures = { manager: () => true };
    w.appFetch = async (url: string) => {
      if (url.includes("?")) {
        historyReads.push(url);
        return { ok:true, json:async () => ({
          events:[{ at:"2026-12-14T00:15:00Z", category:"my_work", kind:"task_completed" }],
          next: url.includes("beforeAt") ? null : { at:"2026-12-14T00:15:00Z", key:`completion:${staffId}` }
        }) };
      }
      reads++;
      return { ok: true, json: async () => ({ checkedAt: "2026-12-14T01:00:00Z", staff: [
        { staffId, name: "<Staff A>", lastSeenAt: "2026-12-14T01:00:00Z", lastWorkAt: "2026-12-14T00:15:00Z", workKind: "task_completed" },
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
    assert.equal(historyReads.length, 0);
    w.document.querySelector("[data-open-activity-history]").click();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(historyReads[0], new RegExp(`staff=${staffId}&category=all`));
    const filter = w.document.querySelector("[data-filter-activity-history]");
    filter.value = "my_work";
    filter.dispatchEvent(new w.Event("change", { bubbles:true }));
    await new Promise(resolve => setImmediate(resolve));
    assert.match(historyReads[1], /category=my_work/);
    w.document.querySelector("[data-more-activity-history]").click();
    await new Promise(resolve => setImmediate(resolve));
    assert.match(historyReads[2], /category=my_work&beforeAt=/);
    assert.equal(w.document.querySelectorAll("[data-user-activity-history] tbody tr").length, 2);
    w.document.querySelector("[data-close-activity-history]").click();
    assert.equal(w.document.querySelector("#activity-history-title"), null);
  } finally {
    dom.window.close();
  }
});
