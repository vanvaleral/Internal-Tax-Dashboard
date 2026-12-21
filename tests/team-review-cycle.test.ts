import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { parseReviewResponse, personalResult, reviewCriterionApplies, teamRecognition, type Member } from "../lib/team-review-cycle.ts";

const ids = ["a","b","c","d","e"];
const payload = (actor: string, score: number | null = 10) => ({
  rows:ids.map(staffId => ({staffId,scores:[score],notes:["private " + actor,"",""]})),
  nominations:[actor === "a" ? ["b"] : ["a"]],team:["",""]
});
test("submissions reject duplicate subjects, self-nominations and out-of-range scores", () => {
  const good = payload("a");
  assert.ok(parseReviewResponse(good,ids,"a",1,1));
  assert.ok(parseReviewResponse(payload("a",null),ids,"a",1,1));
  assert.equal(parseReviewResponse(payload("a",11),ids,"a",1,1), null);
  assert.equal(parseReviewResponse({...good,nominations:[["a"]]},ids,"a",1,1),null);
  assert.equal(parseReviewResponse({...good,nominations:[["b","b"]]},ids,"a",1,1),null);
  assert.equal(parseReviewResponse({...good,rows:[...good.rows.slice(1), good.rows[1]]},ids,"a",1,1),null);
});
test("personal results withhold small groups, hide raw comments, and isolate advice", () => {
  const roster: Member[] = ids.map(staff_id => ({staff_id,name:staff_id.toUpperCase(),response:payload(staff_id),
    submitted_at:"2026-12-16",reviewed_at:null,feedback:null}));
  roster[0].feedback = {strengths:"",development:"",advice:"A only"};
  const result = personalResult(roster,"a",1);
  assert.deepEqual(result.scores,[{self:10,peer:10}]);
  assert.equal(result.feedback?.advice,"A only");
  assert.ok(!("notes" in result));
  assert.equal(personalResult(roster,"b",1).feedback,null);
  assert.equal(personalResult(roster.slice(0,3),"a",1).scores[0].peer,null);
  assert.deepEqual(personalResult(roster.slice(0,3),"a",1,true).notes,[[],[],[]]);
  assert.equal(personalResult(roster,"a",1,true).notes?.[0].length,4);
  assert.deepEqual(teamRecognition(roster,1),[["A"]]);
  assert.deepEqual(teamRecognition(roster.slice(0,3),1),[[]]);
});

test("role-only scores are rejected for the wrong role and the expectation is required once", () => {
  const submission = payload("a",null);
  const options = {expectation:true, applies:(id: string) => reviewCriterionApplies("leader",id === "a" ? "leader" : "staff")};
  submission.rows[0].scores[0] = 8;
  assert.equal(parseReviewResponse(submission,ids,"a",1,1,options),null);
  submission.team.push("More feedback before handoff");
  assert.ok(parseReviewResponse(submission,ids,"a",1,1,options));
  submission.rows[1].scores[0] = 8;
  assert.equal(parseReviewResponse(submission,ids,"a",1,1,options),null);
});

test("participant sends a private test answer and sees approved feedback only after release", async () => {
  const cycleId = "12345678-1234-1234-1234-123456789abc";
  const read = (name: string) => readFileSync(new URL("../public/" + name,import.meta.url),"utf8");
  const dom = new JSDOM(read("team-review-cycle.html"),{url:"https://workspace.test/team-review-cycle.html?id="+cycleId,runScripts:"outside-only"});
  const w = dom.window, doc = w.document;
  try {
    let submitted = false, published = false;
    w.confirm = () => true;
    w.fetch = async (_,init) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        assert.equal(body.action,"submit");
        assert.equal(body.id,cycleId);
        assert.deepEqual(body.response.rows,[
          {staffId:"a",scores:[10],notes:["","",""]},
          {staffId:"b",scores:[7],notes:["","",""]}
        ]);
        assert.deepEqual(body.response.nominations,[["b"]]);
        submitted = true;
        return Response.json({id:cycleId});
      }
      return Response.json({cycle:{id:cycleId,title:"Private test",sample:true,state:published ? "published" : "open"},user:"auth-a",self:"a",
        template:{categories:[{title:"Akurasi",prompt:"Pilih rekan"}],criteria:[{title:"Akurasi",question:"Akurasi hasil kerja",anchors:[]}],scale:Array(10).fill("Nilai"),prompts:["1","2","3","4","5"]},
        roster:[{id:"a",name:"A"},{id:"b",name:"B"}],submitted,
        ...(published ? {result:{name:"A",scores:[{self:10,peer:null}],feedback:{advice:"Private next step"}},recognition:[]} : {})
      });
    };
    const wait = () => new Promise(resolve => setTimeout(resolve,0));
    const script = read("team-review-cycle.js");
    w.eval(script); await wait();
    const candidates = doc.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    assert.equal(candidates.length,1);
    candidates[0].click();
    doc.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    for (const [i,select] of [...doc.querySelectorAll("select")].entries()) {
      select.value = i === 0 ? "10" : "7"; select.dispatchEvent(new w.Event("change"));
    }
    doc.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    doc.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await wait();
    assert.match(doc.querySelector("h2")!.textContent!,/Jawaban sudah diterima/);
    assert.doesNotMatch(doc.body.textContent!,/Private next step/);
    published = true; w.eval(script); await wait();
    assert.match(doc.querySelector("h2")!.textContent!,/Ringkasan pribadi saya/);
    assert.match(doc.body.textContent!,/Private next step/);
  } finally { w.close(); }
});

test("Management requires confirmation to archive a cycle and protects published cycles", async () => {
  const read = (name: string) => readFileSync(new URL("../public/" + name,import.meta.url),"utf8");
  const id = "12345678-1234-1234-1234-123456789abc";
  const dom = new JSDOM(read("team-review-cycle.html"),{url:"https://workspace.test/team-review-cycle.html?manage=1&id="+id,runScripts:"outside-only"});
  const w = dom.window, doc = w.document;
  try {
    let writes = 0, published = false;
    w.fetch = async (_,init) => {
      if (init?.method === "POST") {
        writes++;
        assert.deepEqual(JSON.parse(String(init.body)),{action:"archive",id});
        return Response.json({error:"State changed"},{status:409});
      }
      return Response.json({cycle:{id,title:"Fixture",sample:true,state:published ? "published" : "open"},user:"auth-a",roster:[],recognition:[]});
    };
    const wait = () => new Promise(resolve => setTimeout(resolve,0));
    const script = read("team-review-cycle.js");
    w.eval(script); await wait();
    const remove = doc.querySelector<HTMLButtonElement>(".review-remove")!;
    w.confirm = () => false;
    remove.click();
    assert.equal(writes,0);
    w.confirm = () => true;
    remove.click(); await wait();
    assert.equal(writes,1);
    published = true; w.eval(script); await wait();
    assert.equal(doc.querySelector(".review-remove"),null);
  } finally { w.close(); }
});
