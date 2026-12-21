import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";

test("Monthly Data redraws immediately and keeps the latest pending marker until saved", async () => {
  const dashboard = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
  const source = ["parseDayFirstDate", "obligationLedgerState", "clientDataState", "cycleMonthlyClientData",
    "monthlyDataSaveLabel", "monthlyDataButton", "renderMonthlyDataSave", "activeMonthlyClients",
    "saveMonthlyProgress", "monthlyRowKey", "saveMonthlyClientPatch"].map(name =>
    dashboard.match(new RegExp(`    function ${name}\\([^]*?\\n    \\}`))![0]
  ).join("\n");
  const meta = dashboard.match(/const DATA_STATE_META = \{[^]*?\n    \};/)![0];
  const { window } = new JSDOM("<main></main>");
  try {
    const clients = [{ id: "row1", dataState: "missing", obligations: { ppn: {} } }];
    const state = { activeMonthlyPeriod: "2026-01", monthlyProgress: { "2026-01": structuredClone(clients) } };
    const requests: Array<{ payload: { action?: string; changes: { dataState: string } }; finish: () => void }> = [];
    const create = new Function("document", "clients", "state", "appFetch", `${meta}\n${source}
      const OBLIGATIONS = ["ppn"], IS_OFFLINE_DEMO = false, operationalVersions = {};
      const monthlyRowSaveQueues = new Map(), monthlyDataSaves = new Map(), monthlyPatchFailures = new Map();
      const escapeAttr = String, displayClientName = row => row.id, currentWorkspaceTimestamp = () => "2026-01-15 12:00";
      const setDatabaseStatus = () => {}, clearSyncFailure = () => {}, markSyncFailure = () => {}, scheduleMonthlyReview = () => {};
      const commitUi = () => { document.querySelector("main").innerHTML = monthlyDataButton(activeMonthlyClients()[0]); };
      return { click: () => cycleMonthlyClientData(clients[0]), idle: () => monthlyRowSaveQueues.get("2026-01:row1") };
    `);
    const { click, idle } = create(window.document, clients, state, (_url: string, options: RequestInit) =>
      new Promise(resolve => requests.push({ payload: JSON.parse(String(options.body)), finish: () =>
        resolve({ ok: true, json: async () => ({ data: { version: 1 } }) }) })));
    const button = () => window.document.querySelector<HTMLButtonElement>("[data-cycle-data]")!;
    const tick = () => new Promise(resolve => setImmediate(resolve));

    click();
    assert.equal(button().textContent, "\u2197");
    assert.equal(button().dataset.saveState, "pending");
    assert.ok("requestedAt" in state.monthlyProgress["2026-01"][0].obligations.ppn);
    click();
    const receivedButton = button();
    assert.equal(receivedButton.textContent, "\u2713");
    assert.equal(receivedButton.getAttribute("aria-busy"), "true");

    await tick();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].payload.action, "request-all-data");
    requests[0].finish();
    await tick();
    assert.equal(requests[1].payload.changes.dataState, "received");
    assert.equal(button().dataset.saveState, "pending");
    requests[1].finish();
    await idle();
    assert.equal(button().dataset.saveState, undefined);
    assert.equal(button(), receivedButton);
  } finally {
    window.close();
  }
});
