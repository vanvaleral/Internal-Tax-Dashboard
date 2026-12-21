import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../public/demo.html", import.meta.url), "utf8");
const settings = html.slice(html.indexOf("    const MY_WORK_SOUND_KEY ="), html.indexOf("    const FAME_ANNOUNCEMENT_STORAGE_KEY ="));
const helper = html.slice(html.indexOf("    let myWorkAudioContext;"), html.indexOf("    function rememberMyWorkStepDraft"));
const init = new Function("window", "DEMO_STORAGE_KEY", `${settings}\n${helper}
  function renderAppearanceSettings() {}
  return { play:playMyWorkCompletionBell, save:saveMyWorkSoundSettings, upload:uploadMyWorkSound, get:getMyWorkSoundSettings, status:() => myWorkSoundStatus };
`);
const branches = ["completeMyWorkTrigger", "completeMyWorkStepTrigger"].map(name =>
  html.match(new RegExp(`      if \\(${name}\\) \\{[^]*?\\n      \\}`))![0]
).join("\n");

test("checking a task or step sounds once, while reopening stays silent and still saves", () => {
  const run = new Function("state", "playMyWorkCompletionBell", "saveMyWorkTaskToDatabase", `
    const commitUi = () => {};
    return (completeMyWorkTrigger, completeMyWorkStepTrigger) => { ${branches} };
  `);
  const task = { id:"task-1", done:false, steps:[{ done:false }] };
  const calls: string[] = [];
  const click = run({ myWork:[task] }, () => calls.push("bell"), () => calls.push("save"));
  const checkbox = (id: string, checked: boolean) => ({ checked, getAttribute: () => id });
  click(checkbox("task-1", true), null);
  click(checkbox("task-1", true), null);
  click(checkbox("task-1", false), null);
  click(null, checkbox("task-1:0", true));
  click(null, checkbox("task-1:0", false));
  assert.deepEqual(calls, ["bell", "save", "save", "save", "bell", "save", "save"]);
  assert.equal(task.done, false);
  assert.equal(task.steps[0].done, false);
});

test("the first bell resumes browser audio immediately and reuses its context", async () => {
  let contexts = 0, resumes = 0, starts = 0, stops = 0;
  class Audio {
    state = "suspended";
    currentTime = 2;
    destination = {};
    constructor() { contexts++; }
    async resume() { resumes++; this.state = "running"; }
    createOscillator() { return { frequency:{ value:0 }, connect() {}, start() { starts++; }, stop() { stops++; } }; }
    createGain() { return { connect() {}, gain:{ setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
  }
  const { play } = init({ AudioContext:Audio }, "user-a");
  const first = play();
  assert.equal(resumes, 1);
  await first;
  await play();
  assert.deepEqual([contexts, resumes, starts, stops], [1, 1, 4, 4]);
  await assert.doesNotReject(init({ AudioContext: class { async resume() { throw new Error("blocked"); } } }, "user-a").play());
  await assert.doesNotReject(init({}, "user-a").play());
});

test("mute and presets persist per account, and a valid uploaded sound plays after reload", async () => {
  const store = new Map<string, string>();
  let duration = 1, decoded = 0, played = 0;
  const frequencies: number[] = [];
  const windowMock = {
    atob, btoa, localStorage:{ getItem:(key: string) => store.get(key), setItem:(key: string, value: string) => store.set(key, value) },
    AudioContext:class {
      state = "running"; currentTime = 0; destination = {};
      async decodeAudioData() { decoded++; return { duration }; }
      createBufferSource() { return { connect() {}, start() { played++; } }; }
      createGain() { return { connect() {}, gain:{ setValueAtTime() {}, exponentialRampToValueAtTime() {} } }; }
      createOscillator() {
        return { frequency:{ set value(hz: number) { frequencies.push(hz); } }, connect() {}, start() {}, stop() {} };
      }
    }
  };
  const controls = init(windowMock, "user-a");
  assert.equal(controls.save({ choice:"mute", clip:"", name:"" }), true);
  assert.equal(await init(windowMock, "user-a").play(), false);
  assert.equal(init(windowMock, "user-b").get().choice, "bell");
  controls.save({ choice:"glass", clip:"", name:"" });
  await init(windowMock, "user-a").play();
  assert.deepEqual(frequencies, [1175, 1568]);
  controls.save({ choice:"ping", clip:"", name:"" });
  assert.equal(await init(windowMock, "user-a").play(), true);
  assert.deepEqual(frequencies.slice(-3), [698, 1047, 2094]);
  const file = { name:"test.wav", size:3, arrayBuffer:async () => Uint8Array.of(1, 2, 3).buffer };
  await controls.upload({ ...file, size:600_000 });
  assert.equal(decoded, 0);
  duration = 8;
  await controls.upload(file);
  assert.match(controls.status(), /5 seconds/);
  assert.equal(controls.get().choice, "ping");
  duration = 1;
  await controls.upload(file);
  assert.equal(controls.get().choice, "custom");
  assert.equal(await init(windowMock, "user-a").play(), true);
  assert.equal(played, 1);
  const reloaded = init(windowMock, "user-a");
  reloaded.save({ choice:"bell", clip:"", name:"" });
  assert.equal(init(windowMock, "user-a").get().clip, "");
});
