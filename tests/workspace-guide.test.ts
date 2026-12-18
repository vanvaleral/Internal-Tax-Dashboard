import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { isPublicUiAsset } from "../lib/public-ui-assets.ts";

const script = readFileSync(new URL("../public/workspace-guide.js",import.meta.url),"utf8");
const practice = readFileSync(new URL("../public/workspace-practice.js",import.meta.url),"utf8");
const narration = readFileSync(new URL("../public/workspace-guide-audio.js",import.meta.url),"utf8");

function installSpeech(w: any) {
  const spoken: { text: string; lang: string; voice: { name: string }; onend: () => void }[] = [];
  let cancellations = 0;
  let voices = [{lang:"en-US",name:"English"},{lang:"id-ID",name:"Indonesia",localService:true}];
  w.speechSynthesis = {
    getVoices:() => voices,
    speak:(utterance: (typeof spoken)[number]) => spoken.push(utterance),
    cancel:() => { cancellations++; }
  };
  w.SpeechSynthesisUtterance = class {
    text: string;
    constructor(text: string) { this.text = text; }
  };
  w.eval(narration);
  return {spoken,cancelled:() => cancellations,removeIndonesian:() => { voices = voices.slice(0,1); }};
}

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
    const speech = installSpeech(w);
    w.eval(script);
    const launch = doc.getElementById("workspace-guide-launch"), panel = doc.getElementById("workspace-guide-panel");
    const update = (view:string, userId = "staff-a", ready = true, available = true) =>
      w.WorkspaceGuide.update({view,userId,ready,available});
    const click = (name:string) => (Array.from(panel.querySelectorAll("button")) as HTMLButtonElement[]).find(node => (node.getAttribute("aria-label") || node.textContent) === name)!.click();
    update("my-work-view","staff-a",false);
    assert.equal(launch.hidden,true);
    update("my-work-view");
    assert.equal(launch.textContent,"Mulai panduan");
    assert.equal(panel.hidden,true);
    assert.equal(speech.spoken.length,0);
    launch.click();
    assert.equal(panel.hidden,false);
    const shade = doc.querySelector(".workspace-guide-shade");
    assert.equal(shade.hidden,false);
    assert.equal(doc.activeElement?.id,"workspace-guide-title");
    assert.match(panel.textContent,/LANGKAH 1 DARI 2/);
    assert.equal(speech.spoken.length,1);
    assert.match(speech.spoken[0].text,/Tugas Saya/);
    assert.equal(speech.spoken[0].voice.name,"Indonesia");
    click("Lanjut");
    assert.equal(speech.cancelled(),1);
    assert.match(speech.spoken[1].text,/Buat tugas/);
    click("Hentikan narasi");
    assert.equal(speech.cancelled(),2);
    click("Bisukan suara");
    assert.equal(doc.querySelector(".workspace-guide-target")?.id,"my-work-title");
    assert.equal(shade.style.left,"15px");
    assert.equal(shade.style.width,"110px");
    doc.activeElement.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}));
    assert.equal(speech.cancelled(),2);
    assert.equal(panel.hidden,true);
    assert.equal(shade.hidden,true);
    assert.equal(doc.querySelector(".workspace-guide-target"),null);
    assert.equal(doc.activeElement,launch);
    assert.equal(launch.textContent,"Panduan");
    launch.click();
    assert.equal(speech.spoken.length,2);
    update("dashboard-view");
    assert.equal(panel.hidden,true);
    launch.click();
    assert.match(panel.textContent,/Manajemen/);
    assert.match(panel.textContent,/LANGKAH 1 DARI 2/);
    click("Lanjut");
    assert.ok(doc.querySelector('[data-management-tab="review"].workspace-guide-target'));
    assert.equal(speech.spoken.length,2);
    click("Nyalakan suara");
    assert.equal(speech.spoken.length,3);
    update("dashboard-view","staff-a",true,false);
    assert.equal(launch.hidden,true);
    assert.equal(panel.hidden,true);
    update("my-work-view","staff-b");
    assert.equal(launch.textContent,"Mulai panduan");
  } finally { w.close(); }
});

test("screenshot guides explain actual controls without mock data entry or network writes", () => {
  const dom = new JSDOM("<body><button id='return'>Panduan</button></body>",{url:"https://dashboard.test",runScripts:"outside-only"});
  const w = dom.window as any, doc = w.document;
  try {
    w.fetch = () => assert.fail("The illustrated guide must not use the API");
    const speech = installSpeech(w);
    w.eval(practice);
    const launch = doc.getElementById("return");
    const open = (view:string, topic="") => {
      w.WorkspacePractice.open(view,topic,launch);
      return doc.querySelector(".workspace-practice");
    };
    const click = (label:string) => [...doc.querySelectorAll(".workspace-practice button")].find((node: HTMLButtonElement) => node.getAttribute("aria-label") === label).click();
    const cases = open("cases-view");
    const illustration = () => doc.querySelector(".workspace-practice figure img");
    assert.match(illustration().alt,/Add Case/);
    const checkPhoto = () => {
      const path = new URL(illustration().src).pathname;
      assert.match(path,/^\/guide-screens\/[a-z-]+\.jpg$/);
      assert.equal(isPublicUiAsset(path,"GET"),true);
      assert.equal(isPublicUiAsset(path,"POST"),false);
      const bytes = readFileSync(new URL("../public" + path,import.meta.url));
      assert.equal(bytes.readUInt16BE(0),0xffd8);
    };
    checkPhoto();
    assert.equal(speech.spoken[0].lang,"id-ID");
    assert.equal(speech.spoken[0].text,"Di tab Himbauan, klik Add Case.");
    speech.spoken[0].onend();
    speech.removeIndonesian();
    click("Putar narasi");
    assert.match(cases.querySelector('[role="status"]').textContent,/belum tersedia/);
    for (let i=0;i<4;i++) { click("Berikutnya"); checkPhoto(); }
    assert.match(illustration().alt,/Record payment/);
    assert.match(cases.textContent,/Save all/);
    for (let i=0;i<2;i++) { click("Berikutnya"); checkPhoto(); }
    assert.match(illustration().alt,/Record SP3P2DK & close case/);
    click("Sebelumnya");
    assert.match(illustration().alt,/Record revised SPT/);
    assert.equal(cases.querySelector("form,input,select:not([hidden])"),null);
    click("Tutup");
    assert.equal(doc.activeElement,launch);
    const tasks = open("my-work-view");
    checkPhoto();
    click("Berikutnya"); checkPhoto();
    assert.match(illustration().alt,/Add step/);
    click("Berikutnya"); checkPhoto();
    assert.match(illustration().alt,/Remind me/);
    click("Berikutnya"); checkPhoto();
    assert.match(illustration().alt,/Linked to/);
    click("Berikutnya"); checkPhoto();
    assert.match(tasks.textContent,/Progres kasus terkait/);
    click("Selesai");
    assert.equal(doc.querySelector(".workspace-practice"),null);
    for (const [topic, names] of [["monthly", ["ops-month", "ops-queue"]], ["annual", ["ops-team", "ops-accounting", "ops-tax"]]] as const) {
      open("matrix-view",topic);
      names.forEach((name, index) => {
        if (index) click("Berikutnya");
        checkPhoto();
        assert.ok(illustration().src.endsWith(name + ".jpg"));
      });
      click("Selesai");
    }
    assert.equal(isPublicUiAsset("/guide-screens/unknown.jpg","GET"),false);
    open("client-management-view");
    assert.match(illustration().src,/^data:image\/svg\+xml,/);
    click("Tutup");
    assert.equal(w.localStorage.length,0);
  } finally { w.close(); }
});

test("general guide works from a contextual guide and settings without changing the current page", () => {
  const dom = new JSDOM("<body><section id='cases-view'></section><button id='settings-guide'>Buka panduan semua menu</button></body>",{url:"https://dashboard.test/demo.html",runScripts:"outside-only"});
  const w = dom.window as any, doc = w.document;
  try {
    const speech = installSpeech(w);
    w.eval(practice); w.eval(script);
    const update = (enabled:boolean, availableMenus?:string[]) => w.WorkspaceGuide.update({
      view:"cases-view",userId:"overview-test",ready:true,available:true,enabled,availableMenus
    });
    const button = (label:string) => [...doc.querySelectorAll(".workspace-practice button")].find(
      (node:HTMLButtonElement) => (node.getAttribute("aria-label") || node.textContent) === label
    );
    const heading = () => doc.querySelector(".workspace-practice h3").textContent;
    const picker = () => doc.querySelector(".practice-guide-modes select");
    const launch = doc.getElementById("workspace-guide-launch");
    update(true);
    launch.click();
    assert.equal(heading(),"Add Case");
    button("Semua menu").click();
    assert.equal(heading(),"Operations");
    const labels = [...picker().options].map((option:any)=>option.textContent);
    assert.deepEqual(labels,["Operations","Cases","My Work","Clients","Management","Allocation","Profile","Pusat Notifikasi","Pengaturan"]);
    for (let i=0;i<labels.length;i++) {
      picker().value = String(i);
      picker().dispatchEvent(new w.Event("change"));
      assert.equal(heading(),labels[i]);
      const image = new URL(doc.querySelector(".guide-screenshot img").src);
      assert.equal(isPublicUiAsset(image.pathname,"GET"),true);
      assert.equal(readFileSync(new URL("../public" + image.pathname,import.meta.url)).readUInt16BE(0),0xffd8);
      assert.equal(speech.spoken.at(-1)?.lang,"id-ID");
    }
    button("Menu ini").click(); assert.equal(heading(),"Add Case");
    button("Tutup").click();
    assert.equal(doc.activeElement,launch);
    const settings = doc.getElementById("settings-guide");
    update(false,["cases-view","profile-view"]);
    assert.equal(launch.hidden,true);
    w.WorkspaceGuide.openGeneral(settings);
    assert.equal(heading(),"Cases");
    assert.deepEqual([...picker().options].map((option:any)=>option.textContent),["Cases","Profile","Pengaturan"]);
    assert.equal(w.location.pathname,"/demo.html");
    assert.ok(doc.getElementById("cases-view"));
    button("Tutup").click();
    assert.equal(doc.activeElement,settings);
  } finally { w.close(); }
});
