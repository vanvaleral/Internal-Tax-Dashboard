import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import * as review from "../lib/monthly-compliance-review.ts";
import * as security from "../lib/workspace-security.ts";
import * as monthlyValidation from "../lib/monthly-patch-validation.ts";
import { loadRoute, mockDatabase, request } from "./route-harness.ts";

const before = new Date("2027-01-15T16:59:59Z");
const cutoffPassed = new Date("2027-01-15T17:00:00Z");
const period = "December 2026";
const row = (id: string, fields: Record<string, unknown> = {}) => ({
  id, name: id, taxPicSnapshotProfileId: "pic",
  obligations: { pph21: { status: "awaiting", payableAmount: 25 } },
  ...fields
});
const paid = (date: string) => ({ pph21: { status: "awaiting", payableAmount: 25, paidDate: date, receiptNumber: "NTPN" } });
const pending = (payload: Record<string, unknown>, now = cutoffPassed) => review.pendingMonthlyReview(payload, "pic", now, "2026-12");

test("the cutoff starts after the 15th in Jakarta, only for the snapshot Tax PIC", () => {
  const payload = {
    [period]: [row("own", { taxPicProfileId: "new-pic" }), row("other", { taxPicSnapshotProfileId: "other", accountingPicSnapshotProfileId: "pic" })],
    "November 2026": [row("before-rollout")]
  };
  assert.equal(pending(payload, before), null);
  assert.deepEqual(pending(payload)?.findings.map(item => [item.client, item.kind, item.state]), [
    ["own", "data", "missing"], ["own", "payment", "missing"]
  ]);
});

test("closure requires every applicable client; billing uses observed sends and a strict greater-than-five-day rule", () => {
  const rows = [
    row("late-billing", { firstDataReceivedAt: "2027-01-02T01:00:00Z", firstClaimSentAt: "2027-01-08T02:00:00Z", obligations: paid("9/01/2027") }),
    row("on-target", { firstDataReceivedAt: "2027-01-02", firstClaimSentAt: "2027-01-07", obligations: paid("2027-01-09") }),
    row("legacy", { dataState: "received", claimStatus: "Sent to Client", obligations: paid("2027-01-09") }),
    row("nothing-applicable", { obligations: { pph21: { status: "na" } } })
  ];
  const snapshot = pending({ [period]: rows }, before);
  assert.equal(snapshot?.phase, "final");
  assert.equal(snapshot?.completed, 3);
  assert.deepEqual(snapshot?.findings.map(item => [item.client, item.kind, item.days]), [["late-billing", "billing", 6]]);
  assert.equal(pending({ [period]: [...rows, row("still-open")] }, before), null);
});

test("late data and recorded late payment remain reviewable after the client completes", () => {
  const payload = { [period]: [row("late", { firstDataReceivedAt: "2027-01-16", firstClaimSentAt: "2027-01-24", obligations: paid("2027-01-24") })] };
  const result = pending(payload, new Date("2027-01-26T00:00:00Z"));
  assert.deepEqual(result?.findings.map(item => [item.kind, item.state]), [["data", "late"], ["payment", "late"]]);
});

test("submissions require every server-derived reason and persist without leaking through workspace reads", async () => {
  const db = mockDatabase({ operational_workspace_state: [{ scope:"monthly_compliance", version:1, payload:{ [period]:[row("own")] } }] });
  const route = loadRoute("app/api/operations/route.ts", {
    "@/lib/access": { currentActor: async () => ({ profile:{ id:"pic" }, admin:db }), isLeadership: () => false },
    "@/lib/monthly-compliance-review": { ...review, pendingMonthlyReview: (payload: Record<string, unknown>, pic: string) =>
      review.pendingMonthlyReview(payload, pic, cutoffPassed, "2026-12") },
    "@/lib/monthly-patch-validation": monthlyValidation
  });
  const first = await route.GET(request({}, "?review=1"));
  const { findings, phase, period: key } = first.body.review;
  const submission = { action:"submit-monthly-review", period:key, phase, reasons:Object.fromEntries(findings.map((item: { id:string }) => [item.id, " "])) };
  assert.equal((await route.POST(request(submission))).status, 400);
  assert.equal((await route.GET(request({}, "?review=1"))).body.review.findings.length, 2);
  for (const id of Object.keys(submission.reasons)) submission.reasons[id] = "Awaiting client confirmation";
  assert.equal((await route.POST(request(submission))).status, 200);
  assert.equal((await route.GET(request({}, "?review=1"))).body.review, null);
  const stored = db.tables.operational_workspace_state[0].payload;
  assert.equal(stored[review.monthlyReviewKey].pic[key][0].findings[0].reason, "Awaiting client confirmation");
  assert.equal(security.scopedWorkspace("monthly_compliance", stored, new Set(), "pic", true)[review.monthlyReviewKey], undefined);
  assert.throws(() => security.mergeWorkspace("monthly_compliance", stored, { [review.monthlyReviewKey]:[] }, new Set(), "pic", true));
});

test("the popup blocks dismissal and closes only after the server accepts the reasons", async () => {
  const dashboard = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
  const source = dashboard.match(/    function renderMonthlyReview\([^]*?\n    \}/)![0];
  const { window } = new JSDOM("");
  try {
    window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    window.HTMLDialogElement.prototype.close = function () { this.open = false; };
    const calls: unknown[] = [];
    const create = new Function("document", "appFetch", `
      const safeHtml = value => value, escapeHtml = String, operationalVersions = {};
      ${source}
      return renderMonthlyReview;
    `);
    const render = create(window.document, async (_url: string, options: RequestInit) => {
      calls.push(JSON.parse(String(options.body)));
      return { ok:true, json:async () => ({ review:null, version:2 }) };
    });
    render(pending({ [period]:[row("own")] }));
    const dialog = window.document.querySelector("dialog")!;
    const form = dialog.querySelector("form")!;
    const button = form.querySelector("button")!;
    const inputs = form.querySelectorAll("textarea");
    assert.equal(dialog.open, true);
    assert.equal(dialog.dispatchEvent(new window.Event("cancel", { cancelable:true })), false);
    assert.equal(button.disabled, true);
    inputs[0].value = "Waiting for documents";
    form.dispatchEvent(new window.Event("input"));
    assert.equal(button.disabled, true);
    inputs[1].value = "Waiting for transfer";
    form.dispatchEvent(new window.Event("input"));
    assert.equal(button.disabled, false);
    form.dispatchEvent(new window.Event("submit", { cancelable:true }));
    assert.equal(dialog.open, true);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(calls.length, 1);
    assert.equal(window.document.querySelector("dialog"), null);
  } finally {
    window.close();
  }
});
