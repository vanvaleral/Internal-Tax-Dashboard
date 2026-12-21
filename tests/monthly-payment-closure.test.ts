import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const dashboard = readFileSync(new URL("../public/demo.html", import.meta.url),"utf8");
const functions = ["parseDayFirstDate","obligationLedgerState","isClientCompleted"].map(name =>
  dashboard.match(new RegExp(`    function ${name}\\([^]*?\\n    \\}`))![0]
).join("\n");
const { obligationLedgerState, isClientCompleted } = new Function(functions + "\nreturn {obligationLedgerState,isClientCompleted};")();

test("Monthly requires a payment date and NTPN, not a reporting or billing checkbox", () => {
  const tax = { billingCreated:true, reported:true, paidDate:"", receiptNumber:"" };
  const complete = () => isClientCompleted({obligations:{ppn:tax,pph21:{status:"na"}}});
  assert.equal(obligationLedgerState(tax),"billed");
  assert.equal(complete(),false);
  tax.receiptNumber = "FICTITIOUS-NTPN";
  assert.equal(complete(),false);
  tax.paidDate = "2026-02-30";
  assert.equal(complete(),false);
  tax.paidDate = "2026-02-27";
  tax.billingCreated = false;
  tax.reported = false;
  assert.equal(complete(),true);
  assert.equal(isClientCompleted({obligations:{ppn:{status:"na"}}}),false);
  assert.match(dashboard,/data-toggle-billing-created/);
  assert.doesNotMatch(dashboard,/data-toggle-reported/);
});
