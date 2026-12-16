import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
import { validReviewTemplate } from "../lib/team-review-template.ts";

const read = (file: string) => readFileSync(new URL(`../public/${file}`, import.meta.url), "utf8");

test("personal summary deep link shows fictional feedback without a submission", () => {
  const dom = new JSDOM(read("team-review-preview.html"), { runScripts:"outside-only", url:"https://example.org/?preview=personal" });
  try {
    const doc = dom.window.document;
    dom.window.eval(read("team-review-preview.js"));
    assert.match(doc.querySelector("h2")!.textContent!, /Ringkasan pribadi saya/);
    assert.match(doc.querySelector(".personal-feedback")!.textContent!, /Perlu dikembangkan/);
    assert.equal(doc.querySelectorAll(".comparison tbody tr").length, 6);
    assert.doesNotMatch(doc.body.textContent!, /NaN/);
    doc.querySelector<HTMLButtonElement>('[data-action="preview-personal"]')!.click();
    assert.match(doc.querySelector("h2")!.textContent!, /Pusat Notifikasi/);
    doc.querySelector<HTMLButtonElement>('[data-action="sample-personal"]')!.click();
    assert.match(doc.querySelector("h2")!.textContent!, /Ringkasan pribadi saya/);
  } finally { dom.window.close(); }
});

test("results preview opens from a sample notification without completing a review", () => {
  const dom = new JSDOM(read("team-review-preview.html"), { runScripts:"outside-only" });
  try {
    const { document:doc } = dom.window;
    dom.window.eval(read("team-review-preview.js"));
    doc.querySelector<HTMLButtonElement>('[data-action="preview-results"]')!.click();
    assert.match(doc.body.textContent!, /Pusat Notifikasi/);
    doc.querySelector<HTMLButtonElement>('[data-action="recognition"]')!.click();
    assert.equal(doc.querySelectorAll(".recognition-card").length, 5);
    assert.equal(doc.querySelector('[data-action="own-summary"]'), null);
  } finally { dom.window.close(); }
});

test("management sheet previews unsaved edits and preserves them on conflict", async () => {
  const dom = new JSDOM(read("team-review-editor.html"), { runScripts:"outside-only", url:"https://example.org/" });
  const w = dom.window;
  const doc = w.document;
  try {
    const source = read("team-review-preview.js");
    const template = JSON.parse(source.split("const defaults = ")[1].split(";\n  function toTen")[0]);
    assert.ok(validReviewTemplate(template));
    assert.equal(validReviewTemplate(template, true), false);
    assert.equal(validReviewTemplate({ ...template, criteria:[] }), false);
    let saves = 0;
    w.fetch = async (_, init) => {
      if (!init?.body) return Response.json({ version:1, template, user:"demo" });
      const body = JSON.parse(String(init.body));
      assert.equal(body.version, 1);
      assert.equal(body.template.criteria[0].title, "<b>Baru</b>");
      assert.ok(validReviewTemplate(body.template, true));
      assert.equal(body.template.scale.length, 10);
      saves++;
      return saves === 1 ? Response.json({error:"Conflict"}, {status:409}) : Response.json({version:2});
    };
    w.eval(read("team-review-editor.js"));
    w.eval(source);
    const wait = () => new Promise(resolve => setTimeout(resolve, 0));
    await wait();
    const click = (selector:string) => doc.querySelector<HTMLButtonElement>(selector)!.click();
    assert.equal(doc.querySelectorAll("tbody tr").length, 18);
    const anchor = () => doc.querySelector<HTMLTextAreaElement>("tbody td:nth-child(5) textarea")!;
    anchor().value = "Edited description";
    anchor().dispatchEvent(new w.Event("input"));
    click("#scores button:nth-child(10)");
    assert.equal(anchor().value, template.criteria[0].anchors[0]);
    click("#scores button:first-child");
    assert.equal(anchor().value, "Edited description");
    const field = doc.querySelector<HTMLTextAreaElement>("tbody textarea")!;
    field.value = "<b>Baru</b>";
    field.dispatchEvent(new w.Event("input"));
    click("#preview");
    assert.match(doc.querySelector("#review-flow")!.textContent!, /<b>Baru<\/b>/);
    assert.equal(doc.querySelector("#review-flow b"), null);
    click("#return");
    click("#review-results");
    assert.match(doc.querySelector("#review-flow h2")!.textContent!, /Telaah hasil/);
    assert.ok(doc.querySelector("#review-flow .review-evidence"));
    assert.equal(doc.querySelectorAll("[data-advice-person]").length, 4);
    const advice = doc.querySelector<HTMLTextAreaElement>('[data-advice-person="1"]')!;
    advice.value = "Bela's next step <b>example</b>";
    advice.dispatchEvent(new w.Event("input", { bubbles:true }));
    click('[data-action="preview-advice"][data-person="1"]');
    assert.match(doc.querySelector("#review-flow")!.textContent!, /Bela · Tax/);
    assert.equal(doc.querySelector("[data-supervisor-advice]")?.textContent, advice.value);
    assert.equal(doc.querySelector("[data-supervisor-advice] b"), null);
    click('[data-action="close-review"]');
    click('[data-action="preview-advice"][data-person="0"]');
    assert.doesNotMatch(doc.querySelector("[data-supervisor-advice]")!.textContent!, /Bela's next step/);
    click('[data-action="close-review"]');
    click("#return");
    assert.equal(doc.activeElement?.id, "review-results");
    click("#save"); await wait();
    assert.equal(doc.querySelector("#status")!.textContent, "Conflict");
    assert.equal(field.value, "<b>Baru</b>");
    click("#save"); await wait();
    assert.match(doc.querySelector("#status")!.textContent!, /Versi 2/);
  } finally { w.close(); }
});

for (const count of [6, 18]) test(`preview with ${count} criteria preserves private answers and gates recognition`, () => {
  const dom = new JSDOM(read("team-review-preview.html"), { runScripts: "outside-only" });
  try {
    const { window } = dom;
    const doc = window.document;
    Object.defineProperty(window, "fetch", { value: () => { throw new Error("Preview must not send responses"); } });
    window.eval(read("team-review-preview.js"));
    const click = (action: string) => doc.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!.click();
    const next = () => doc.querySelector("form")!.dispatchEvent(new window.Event("submit", { bubbles:true, cancelable:true }));
    const rate = (person: number, value: string) => doc.querySelector<HTMLInputElement>(`[name="person-${person}"][value="${value}"]`)!.click();
    assert.doesNotMatch(doc.body.textContent!, /Data contoh|Simulasi/);
    doc.querySelector<HTMLInputElement>(count === 18 ? "[data-full]" : "[data-short]")!.click();
    click("launch");
    assert.match(doc.body.textContent!, /Pusat Notifikasi/);
    click("instructions");
    assert.ok(doc.body.textContent!.includes(`${count} kriteria`));
    click("open");
    const candidates = () => [...doc.querySelectorAll<HTMLInputElement>("[data-nominee]")];
    candidates().forEach(input => input.click());
    assert.equal(candidates().filter(input => input.checked).length, 3);
    assert.match(doc.querySelector("[data-error]")!.textContent!, /paling banyak tiga/);
    next();
    click("back-nomination");
    assert.equal(candidates().filter(input => input.checked).length, 3);
    next();
    doc.querySelector<HTMLInputElement>("[data-skip-nomination]")!.click();
    assert.ok(candidates().every(input => input.disabled && !input.checked));
    next();
    next();
    next();
    assert.match(doc.querySelector("h2")!.textContent!, /Kreativitas yang berdampak/);
    next();
    assert.equal(doc.querySelectorAll("fieldset").length, 5);
    assert.match(doc.querySelector("h2")!.textContent!, /Akurasi hasil kerja/);
    assert.equal(doc.querySelectorAll(".review-anchors dt").length, 3);
    assert.match(doc.querySelector(".review-anchors")!.textContent!, /Angka sesuai dengan dokumen pendukung/);
    next();
    assert.match(doc.querySelector("[data-error]")!.textContent!, /Ari/);
    for (let criterion = 0; criterion < count; criterion++) {
      if (criterion === count - 1) assert.match(doc.querySelector("h2")!.textContent!, /Kreativitas/);
      for (let person = 0; person < 5; person++) rate(person, person === 0 ? "unobserved" : "5");
      if (criterion === 0) rate(4, "unobserved");
      if (criterion === count - 1) {
        assert.equal(doc.querySelectorAll(".review-anchors dt").length, 5);
        rate(4, "10");
      }
      next();
    }
    doc.querySelector<HTMLInputElement>('[name="workload"][value="Sebagian"]')!.click();
    const note = doc.querySelector<HTMLTextAreaElement>("textarea")!;
    note.value = "A sample note";
    note.dispatchEvent(new window.Event("input", { bubbles:true }));
    const own = doc.querySelector<HTMLTextAreaElement>('[data-person="4"][data-note="creative"]')!;
    own.value = "Private <b>example</b>";
    own.dispatchEvent(new window.Event("input", { bubbles:true }));
    click("back");
    assert.equal(doc.querySelector<HTMLInputElement>('[name="person-0"]:checked')!.value, "unobserved");
    next();
    assert.equal(doc.querySelector<HTMLTextAreaElement>("textarea")!.value, "A sample note");
    assert.equal(doc.querySelector<HTMLInputElement>('[name="workload"]:checked')!.value, "Sebagian");
    click("check");
    assert.ok(doc.querySelector(".summary-list")!.textContent!.includes(`Ari0/${count} teramati`));
    click("finish");
    assert.match(doc.querySelector("h2")!.textContent!, /Terima kasih/);
    assert.equal(doc.querySelector('[data-action="recognition"]'), null);
    click("close-review");
    assert.equal(doc.querySelector('[data-action="recognition"]'), null);
    assert.match(doc.querySelector("h2")!.textContent!, /Telaah hasil/);
    assert.match(doc.querySelector(".review-evidence")!.textContent!, /3 observasi/);
    assert.match(doc.querySelectorAll(".review-evidence")[1].textContent!, /bukti belum cukup/);
    next();
    assert.equal(doc.querySelector('[data-action="recognition"]'), null);
    doc.querySelector<HTMLInputElement>("[data-release-confirm]")!.click();
    next();
    click("recognition");
    const cards = [...doc.querySelectorAll(".recognition-card")];
    assert.equal(cards.length, 5);
    assert.match(cards[0].textContent!, /Ari · Bela · Citra/);
    assert.doesNotMatch(doc.body.textContent!, /A sample note|Private/);
    click("own-summary");
    assert.match(doc.querySelector("h2")!.textContent!, /Ringkasan pribadi saya/);
    const rows = doc.querySelectorAll(".comparison tbody tr");
    assert.equal(rows.length, count);
    assert.deepEqual([...rows[0].querySelectorAll("td")].map(td => td.textContent), ["–","7,3","–"]);
    assert.deepEqual([...rows[count-1].querySelectorAll("td")].map(td => td.textContent), ["10","6,7","+3,3"]);
    assert.equal(doc.querySelector("[data-own-example]")!.textContent, own.value);
    assert.doesNotMatch(doc.body.textContent!, /A sample note/);
  } finally { dom.window.close(); }
});
