import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";

const html = readFileSync(new URL("../public/tax-claim-template.html", import.meta.url), "utf8");
const amountScript = readFileSync(new URL("../public/claim-values.js", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const page = (query: string) => new JSDOM(html,{
  url:`https://dashboard.test/tax-claim-template.html?${query}`,runScripts:"outside-only"
});

test("the first inline script selects a whitelisted design before claim CSS or body markup", () => {
  assert.ok(scripts[0].index! < html.indexOf("<style>"));
  for (const [query,theme,header,edge] of [
    ["theme=slate&header=orbit&orbitEdge=straight","slate","orbit","straight"],
    ["theme=heritage&header=prism","heritage","prism",undefined],
    ["theme=constructor&header=unknown&orbitEdge=other",undefined,undefined,undefined]
  ]) {
    const { window:w } = page(query!);
    try {
      w.eval(scripts[0][1]);
      const root = w.document.documentElement;
      assert.equal(root.dataset.claimTheme,theme);
      assert.equal(root.className,header ? `header-${header}` : "");
      assert.equal(root.dataset.orbitEdge,edge);
    } finally { w.close(); }
  }
});

test("a saved Orbit claim stays hidden while waiting for data, then reveals the saved version", async () => {
  const { window:w } = page("theme=slate&header=orbit&orbitEdge=straight&claimId=fictional");
  try {
    let resolve!: (response: Response) => void;
    (w as any).fetch = () => new Promise<Response>(done => { resolve = done; });
    assert.equal(w.document.body.dataset.claimReady,"false");
    w.eval(scripts[0][1]);
    w.eval(amountScript);
    w.eval(scripts[1][1]);
    assert.equal(w.document.body.dataset.claimReady,"false");
    assert.equal(w.document.documentElement.className,"header-orbit");
    resolve(new Response(JSON.stringify({data:{updated_at:"v1",draft:{client:"PT FIKTIF"}}})));
    await new Promise(done => setImmediate(done));
    assert.equal(w.document.body.dataset.claimReady,"true");
    assert.equal(w.document.querySelector<HTMLInputElement>('[data-draft="client"]')?.value,"PT FIKTIF");
  } finally { w.close(); }
});
