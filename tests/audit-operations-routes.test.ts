import assert from "node:assert/strict";
import test from "node:test";
import { loadRoute, mockDatabase, request } from "./route-harness.ts";
import * as security from "../lib/workspace-security.ts";
import * as monthlyValidation from "../lib/monthly-patch-validation.ts";

function fixture(role = "staff") {
  const profile = { id: role === "staff" ? "a" : "supervisor", role, full_name: "Synthetic User" };
  const a = { databaseId: "A", name: "Client A", taxPicSnapshotProfileId: "a", serviceFee: 100, notes: "", dataState: "missing", obligations: { pph21: { status: "awaiting", receiptNumber: "" } } };
  const b = { databaseId: "B", name: "Client B", taxPicSnapshotProfileId: "b", serviceFee: 999 };
  const db = mockDatabase({
    operational_workspace_state: [{ scope: "annual_tax", version: 1, payload: [a, b] }, { scope: "monthly_compliance", version: 1, payload: { "August 2026": [a, b] } }],
    client_master: [{ id: "A", client_code: "CL-001", legal_name: "Client A", tax_pic_profile_id: "a", status: "Active" }, { id: "B", client_code: "CL-002", legal_name: "Client B", tax_pic_profile_id: "b", status: "Active" }],
    staff_profiles: [{ id: "a", full_name: "Synthetic Tax", team_division: "Tax Team", directory_active: true }]
  });
  const route = loadRoute("app/api/operations/route.ts", { "@/lib/access": { currentActor: async () => ({ profile, admin: db }), isLeadership: (value: string) => value !== "staff" }, "@/lib/workspace-security": security, "@/lib/monthly-patch-validation": monthlyValidation });
  return { route, db, a, b };
}

test("F01 obsolete annual PUT cannot overwrite another PIC's records", async () => {
  const { route, db, a } = fixture();
  const response = await route.PUT(request({ scope: "annual_tax", version: 1, payload: [{ ...a, notes: "changed" }] }));
  assert.equal(response.status, 409);
  assert.equal(db.tables.operational_workspace_state[0].payload.length, 2);
  assert.equal(response.body.code, "ANNUAL_SHEET_REQUIRED");
  assert.equal(db.tables.operational_workspace_state[0].payload[0].notes, "");
  assert.equal(JSON.stringify(response.body).includes("serviceFee"), false);
});

test("F02 GET, PUT and version-conflict responses never return another staff's client or fees", async () => {
  const { route, a } = fixture();
  const read = await route.GET(request());
  assert.equal(JSON.stringify(read.body).includes("Client B"), false);
  assert.equal(JSON.stringify(read.body).includes("serviceFee"), false);
  const saved = await route.PUT(request({ scope: "monthly_compliance", version: 1, payload: { "August 2026": [a] } }));
  assert.equal(JSON.stringify(saved.body).includes("Client B"), false);
  const conflict = await route.PUT(request({ scope: "annual_tax", version: 0, payload: [a] }));
  assert.equal(conflict.status, 409);
  assert.equal(JSON.stringify(conflict.body).includes("Client B"), false);
  assert.equal(JSON.stringify(conflict.body).includes("serviceFee"), false);
});

test("F03 stale monthly saves and atomic write races fail without overwriting newer state", async () => {
  const { route, db, a } = fixture();
  const body = { scope: "monthly_compliance", version: 0, payload: { "August 2026": [{ ...a, notes: "stale" }] } };
  assert.equal((await route.PUT(request(body))).status, 409);
  body.version = 1;
  db.beforeWrite = () => { db.tables.operational_workspace_state[1].version = 2; };
  assert.equal((await route.PUT(request(body))).status, 409);
  assert.equal(db.tables.operational_workspace_state[1].payload["August 2026"][0].notes, "");
});

test("F03 original PIC can save historical periods after client reassignment", async () => {
  const { route, db, a } = fixture();
  db.tables.client_master[0].tax_pic_profile_id = "new-pic";
  const saved = await route.PUT(request({ scope: "monthly_compliance", version: 1, payload: { "August 2026": [{ ...a, notes: "historical correction" }] } }));
  assert.equal(saved.status, 200);
  assert.equal(db.tables.operational_workspace_state[1].payload["August 2026"].length, 2);
  assert.equal(saved.body.data.payload["August 2026"][0].notes, "historical correction");
});

test("monthly row PATCH saves only the edited fields and preserves other clients", async () => {
  const { route, db } = fixture();
  const response = await route.PATCH(request({
    period: "August 2026",
    rowId: "A",
    changes: { dataState: "received", obligations: { pph21: { receiptNumber: "NTPN-123" } } }
  }));
  assert.equal(response.status, 200);
  const rows = db.tables.operational_workspace_state[1].payload["August 2026"];
  assert.equal(rows[0].dataState, "received");
  assert.equal(rows[0].obligations.pph21.receiptNumber, "NTPN-123");
  assert.equal(rows[0].serviceFee, 100);
  assert.equal(rows[1].name, "Client B");
});

test("client-wide data request updates only untouched obligations and retries safely", async () => {
  const { route, db } = fixture();
  const row = db.tables.operational_workspace_state[1].payload["August 2026"][0];
  row.obligations = {
    pph21:{status:"awaiting"}, unifikasi:{status:"na"}, pph25:{status:"awaiting",payableAmount:100},
    phrpb1:{status:"awaiting",receiptNumber:"proof"}, ppn:{status:"awaiting",requestedAt:"2026-01-01"}
  };
  const body = {action:"request-all-data",period:"August 2026",rowId:"A",changes:{dataState:"requesting",followUpCount:1,lastUpdated:"2026-12-18 10:00"}};
  assert.equal((await route.PATCH(request(body))).status,200);
  const saved = db.tables.operational_workspace_state[1].payload["August 2026"][0];
  assert.match(saved.obligations.pph21.requestedAt,/^\d{4}-\d{2}-\d{2}$/);
  assert.equal(saved.obligations.unifikasi.requestedAt,undefined);
  assert.equal(saved.obligations.pph25.requestedAt,undefined);
  assert.equal(saved.obligations.phrpb1.requestedAt,undefined);
  assert.equal(saved.obligations.ppn.requestedAt,"2026-01-01");
  assert.equal((await route.PATCH(request(body))).status,200);
  assert.equal(db.tables.operational_workspace_state[1].payload["August 2026"][0].followUpCount,1);
  assert.equal((await route.PATCH(request({...body,rowId:"B"}))).status,403);
});

test("monthly row PATCH rejects malformed values before writing the workspace", async () => {
  const { route, db } = fixture();
  const before = structuredClone(db.tables.operational_workspace_state[1]);
  const response = await route.PATCH(request({
    period: "August 2026",
    rowId: "A",
    changes: { obligations: { pph21: { payableAmount: "not a number" } } }
  }));
  assert.equal(response.status, 400);
  assert.deepEqual(db.tables.operational_workspace_state[1], before);
});

test("monthly billing marker and observed timestamps do not overwrite legacy reporting", async () => {
  const { route, db } = fixture();
  const read = () => db.tables.operational_workspace_state[1].payload["August 2026"][0];
  read().obligations.pph21.reported = true;
  const patch = (changes: unknown) => route.PATCH(request({period:"August 2026",rowId:"A",changes}));
  assert.equal((await patch({dataState:"received",obligations:{pph21:{payableAmount:100,billingCreated:true}}})).status,200);
  assert.equal(read().obligations.pph21.billingCreated,true);
  assert.equal(read().obligations.pph21.reported,true);
  assert.match(read().firstDataReceivedAt,/T/);
  assert.match(read().obligations.pph21.firstCalculatedAt,/T/);
  const first = read().obligations.pph21.firstBillingCreatedAt;
  assert.match(first,/T/);
  assert.equal((await patch({obligations:{pph21:{billingCreated:false}}})).status,200);
  assert.equal(read().obligations.pph21.billingCreated,false);
  assert.equal(read().obligations.pph21.firstBillingCreatedAt,first);
  assert.equal((await patch({obligations:{pph21:{billingCreated:"true"}}})).status,400);
});

test("F08 supervisor generating another PIC's month receives the generated queue", async () => {
  const { route, db } = fixture("supervisor");
  const response = await route.POST(request({ action: "generate-monthly-period", period: "2026-09", targetProfileId: "a" }));
  assert.equal(response.status, 200);
  assert.equal(response.body.created, 1);
  assert.equal(response.body.data.payload["September 2026"].length, 1);
  assert.equal(db.tables.operational_workspace_state[1].payload["September 2026"][0].taxPicSnapshotProfileId, "a");
});
