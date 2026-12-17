import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";

const script = readFileSync(new URL("../public/workspace-guide.js",import.meta.url),"utf8");
const practice = readFileSync(new URL("../public/workspace-practice.js",import.meta.url),"utf8");

test("guide is optional, skips unavailable controls, and follows the current menu", () => {
  const dom = new JSDOM(`<section id="my-work-view">
    <input id="my-work-title"><button class="my-work-open-task" hidden>Private task</button>
    <button data-my-work-tab="archived" disabled>Archive</button>
    </section><section id="dashboard-view"><button data-management-tab="review">Team Review</button></section>`,
    { url:"https://dashboard.test",runScripts:"outside-only",pretendToBeVisual:true });
  const w = dom.window as any, doc = w.document;
  try {
    w.HTMLElement.prototype.getClientRects = () => [{width:100,height:30}];
    w.HTMLElement.prototype.getBoundingClientRect = () => ({top:90,left:20,right:120,bottom:120,width:100,height:30});
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.eval(practice);
    w.eval(script);
    const launch = doc.getElementById("workspace-guide-launch"), panel = doc.getElementById("workspace-guide-panel");
    const update = (view:string, userId = "staff-a", ready = true, available = true) =>
      w.WorkspaceGuide.update({view,userId,ready,available});
    const click = (name:string) => (Array.from(panel.querySelectorAll("button")) as HTMLButtonElement[]).find(node => node.textContent === name)!.click();
    update("my-work-view","staff-a",false);
    assert.equal(launch.hidden,true);
    update("my-work-view");
    assert.equal(launch.textContent,"Mulai panduan");
    assert.equal(panel.hidden,true);
    launch.click();
    assert.equal(panel.hidden,false);
    const shade = doc.querySelector(".workspace-guide-shade");
    assert.equal(shade.hidden,false);
    assert.equal(doc.activeElement?.id,"workspace-guide-title");
    assert.match(panel.textContent,/LANGKAH 1 DARI 2/);
    click("Lanjut");
    assert.equal(doc.querySelector(".workspace-guide-target")?.id,"my-work-title");
    assert.equal(shade.style.left,"15px");
    assert.equal(shade.style.width,"110px");
    doc.activeElement.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));
    assert.equal(panel.hidden,true);
    assert.equal(shade.hidden,true);
    assert.equal(doc.querySelector(".workspace-guide-target"),null);
    assert.equal(doc.activeElement,launch);
    assert.equal(launch.textContent,"Panduan");
    launch.click();
    update("dashboard-view");
    assert.equal(panel.hidden,true);
    launch.click();
    assert.match(panel.textContent,/Manajemen/);
    assert.match(panel.textContent,/LANGKAH 1 DARI 2/);
    click("Lanjut");
    assert.ok(doc.querySelector('[data-management-tab="review"].workspace-guide-target'));
    update("dashboard-view","staff-a",true,false);
    assert.equal(launch.hidden,true);
    assert.equal(panel.hidden,true);
    update("my-work-view","staff-b");
    assert.equal(launch.textContent,"Mulai panduan");
  } finally { w.close(); }
});

test("practice creates mock case milestones and linked task progress without network writes", () => {
  const dom = new JSDOM("<body><button id='return'>Panduan</button></body>",{url:"https://dashboard.test",runScripts:"outside-only"});
  const w = dom.window as any, doc = w.document;
  try {
    w.fetch = () => assert.fail("Practice must not use the API");
    w.eval(practice);
    const launch = doc.getElementById("return");
    const open = (view:string) => {
      w.WorkspacePractice.open(view,"",launch);
      return doc.querySelector(".workspace-practice");
    };
    const save = () => doc.querySelector(".workspace-practice form button[type='submit']").click();
    const cases = open("cases-view");
    for (let i=0;i<6;i++) save();
    assert.match(cases.textContent,/Kasus ditutup: LATIHAN\/SP3P2DK\/001/);
    assert.match(cases.textContent,/Pembayaran diverifikasi/);
    cases.querySelector("header button").click();
    const tasks = open("my-work-view");
    for (let i=0;i<4;i++) save();
    assert.match(tasks.textContent,/Tertaut: Himbauan/);
    assert.equal(tasks.querySelector(".practice-evidence li"),null);
    save();
    assert.match(tasks.querySelector(".practice-evidence li").textContent,/Subtugas selesai/);
    save();
    assert.match(tasks.textContent,/Tugas selesai · Kasus tetap terbuka/);
    assert.equal(tasks.querySelectorAll(".practice-evidence li").length,2);
    assert.equal(w.localStorage.length,0);
  } finally { w.close(); }
});
