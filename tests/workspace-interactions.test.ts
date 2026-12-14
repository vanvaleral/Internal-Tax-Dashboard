import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const demo = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
const operationsRoute = readFileSync(new URL("../app/api/operations/route.ts", import.meta.url), "utf8");

test("monthly generation previews scoped rows before writing", () => {
  assert.match(demo, /action: "preview-monthly-period"/);
  assert.match(demo, /monthlyGenerationPreview/);
  assert.match(demo, /data-confirm-monthly-generation="yes"/);
  assert.match(demo, /class="generation-preview-table"/);
  assert.match(operationsRoute, /clients: candidates\.map/);
  assert.match(operationsRoute, /accountingPic: client\.accounting_pic_name/);
});

test("client editor resolves records from Client Master instead of a monthly snapshot", () => {
  assert.match(demo, /const managedClients = clientMasterClients/);
  assert.match(demo, /clientMasterClients\.find\(\(item\) => item\.id === editor\.id\)/);
  assert.match(demo, /if \(editClientTrigger\)[\s\S]*?state\.clientEditor = \{ kind: "client", id: state\.activeClientFormId \};\s+renderClientEditor\(\)/);
});

test("allocation PIC drafts resolve the same Client Master rows that Apply uses", () => {
  for (const field of ["acc", "tax"]) {
    assert.match(demo, new RegExp(`if \\(target\\.matches\\(\\"\\[data-allocation-${field}\\]\\"\\)\\) \\{[\\s\\S]*?const client = clientMasterClients\\.find\\(\\(item\\) => item\\.id === clientId\\)`));
  }
  assert.match(demo, /if \(applyAllocationTrigger\) \{[\s\S]*?clientMasterClients\.forEach/);
});

test("operations row expansion is navigation-only and does not save the workspace", () => {
  assert.match(demo, /function bindDirectRowActions\(\)/);
  assert.match(demo, /state\.expandedClientId = state\.expandedClientId === clientId \? "" : clientId;\s+state\.selectedClientId = clientId;\s+commitWorkspaceNavigation\("replace"\)/);
});

test("Monthly Compliance uses an accessible custom collapse icon with matched action height", () => {
  assert.match(demo, /\.monthly-detail-action \{ height:28px; \}/);
  assert.match(demo, /class="tiny-btn monthly-detail-action" data-generate-claim/);
  assert.match(demo, /data-open-monthly-claim>Create Tax Claim/);
  assert.match(demo, /monthlyClaimTrigger\) \{ chooseMonthlyTaxClaim\(monthlyClaimTrigger\)/);
  assert.match(demo, /await openMonthlyTaxClaim\(client\); dialog.close\(\)/);
  assert.match(demo, /class="tiny-btn monthly-detail-action monthly-collapse-btn"[\s\S]*?aria-label="Collapse client details"/);
  assert.match(demo, /class="monthly-collapse-icon"/);
  assert.doesNotMatch(demo, /data-row-toggle="\$\{row\.id\}">Collapse<\/button>/);
});

test("Operations starts its batched save well below one second", () => {
  assert.match(demo, /operationalSaveTimers\[scope\] = window\.setTimeout\([\s\S]*?}, 150\);/);
});

test("Operations reads the latest baseline only after the previous queued save finishes", () => {
  assert.match(demo, /previousSave\.catch\(\(\) => \{\}\)\.then\(async \(\) => \{\s+const failed = operationalFailed\[scope\];[\s\S]*?const baseline = structuredClone/);
  assert.match(demo, /const baseVersion = failed\?\.version \?\? operationalVersions\[scope\] \?\? 0/);
});

test("Monthly completion depends on received data, NTPN, and reported obligations without billing upload", () => {
  assert.match(demo, /if \(item\.reported && item\.receiptNumber\) return "completed"/);
  assert.match(demo, /return clientDataState\(client\) === "received" && obligationsDone/);
  assert.doesNotMatch(demo, /Billing PDF not uploaded/);
  assert.doesNotMatch(demo, /data-simulate-billing/);
});

test("sidebar uses LMATS Consulting Tax Dashboard branding", () => {
  assert.match(demo, /<div class="eyebrow">LMATS Consulting<\/div>\s+<h1>Tax Dashboard<\/h1>/);
});

test("tax claim generation can update the non-blocking database status", () => {
  assert.match(demo, /function setDatabaseStatus\(status\)/);
  assert.match(demo, /function openMonthlyTaxClaim\(client\)/);
  assert.match(demo, /generateClaim\(client\);\s+saveMonthlyProgress\(\);[\s\S]*?claimWindow\.location\.replace/);
});

test("tax claim opens immediately and submits the latest payable values", () => {
  assert.match(demo, /const claimWindow = window\.open\("", "_blank"\)/);
  assert.match(demo, /obligations: client\.obligations/);
  assert.match(demo, /claimWindow\.location\.replace\(taxClaimEditorUrl\(result\.data\.id\)\)/);
  assert.match(demo, /claimWindow\.name = JSON\.stringify\(\{ type: "monthly-tax-claim-bootstrap"/);
});

test("new claims, saved drafts and print snapshots share the approved Cyan Orbit design", () => {
  assert.match(demo, /new URLSearchParams\(\{ theme: "slate", header: "orbit", orbitEdge: "straight", claimId \}\)/);
  assert.match(demo, /if \(printId\) params\.set\("printId", printId\)/);
  assert.match(demo, /if \(openClaimPrintTrigger\) \{[^}]+window\.open\(taxClaimEditorUrl\(claimId, id\)/);
  assert.match(demo, /if \(openSavedClaimTrigger\) \{[^}]+window\.open\(taxClaimEditorUrl\(id\)/);
});

test("monthly Edit Mode supports selection and explicit permanent deletion", () => {
  assert.match(demo, /operations-matrix \$\{state\.monthlyEditMode \? "is-editing" : ""\}/);
  assert.match(demo, /operations-matrix\.is-editing thead th:nth-child\(2\)[\s\S]{0,180}left: 38px/);
  assert.match(demo, /data-toggle-monthly-edit="yes">Edit Mode/);
  assert.match(demo, /data-select-all-monthly-rows="yes"/);
  assert.match(demo, /data-select-monthly-row=/);
  assert.match(demo, /method: "DELETE"/);
  assert.match(demo, /This action cannot be undone and the rows will not be moved to Recently Deleted/);
});

test("delete actions share the custom SVG trash icon", () => {
  assert.match(demo, /function deleteIcon\(\)/);
  assert.match(demo, /class="delete-icon"/);
  assert.doesNotMatch(demo, /&#128465;/);
  assert.match(demo, /data-delete-monthly-rows="yes"[\s\S]*?\$\{deleteIcon\(\)\}Delete/);
});
