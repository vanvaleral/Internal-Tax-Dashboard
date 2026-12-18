/* Loopback-only capture server. Uses the real dashboard UI with fictional data. */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname,"../public");
const sizes = {".js":"text/javascript",".css":"text/css",".woff2":"font/woff2",".ttf":"font/ttf",
  ".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp",".ico":"image/x-icon"};
const headers = {
  "Cache-Control":"no-store",
  "Content-Security-Policy":"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'",
  "X-Content-Type-Options":"nosniff"
};
const stages = ["empty","progress","ba","payment","revision","closed"];
const views = new Set(["cases-view","my-work-view","matrix-view","client-management-view","dashboard-view","allocation-view","profile-view","announcement-view"]);
const synthetic = {
  id:"capture-case", clientName:"PT Contoh Panduan", caseCategory:"Himbauan", caseType:"SP2DK",
  letterNumber:"S-CONTOH/001", letterDate:"2026-12-01", receivedDate:"2026-12-03",
  subject:"Klarifikasi laporan contoh", taxYear:"2025", taxPic:"PIC Pajak Contoh",
  accountingPic:"PIC Akuntansi Contoh", stage:"In Progress", workflowAvailable:true
};
function sceneFor(url) {
  const stage = Math.max(0,stages.indexOf(url.searchParams.get("stage") || "progress"));
  const view = url.searchParams.get("view");
  const item = structuredClone(synthetic);
  item.workflow = {
    result:stage >= 2 ? {number:"BA-CONTOH/001",date:"2026-12-07",text:"Hasil pembahasan contoh"} : null,
    products:stage >= 2 ? [{id:"p1",tax:"PPh Pasal 29",period:"2025",amount:1000000,revise:true,
      filing:stage >= 4 ? {number:"BPE-CONTOH/001",date:"2026-12-11"} : null}] : [],
    schedule:stage >= 2 ? [{id:"s1",productId:"p1",due:"2026-12-10",amount:1000000}] : [],
    payments:stage >= 3 ? [{id:"r1",scheduleId:"s1",date:"2026-12-09",proof:"BAYAR-CONTOH/001",amount:1000000,verified:true}] : [],
    events:[], final:stage === 5 ? {number:"SP3P2DK-CONTOH/001",date:"2026-12-16"} : null
  };
  const completedAt=Date.parse("2026-12-16T09:00:00+08:00");
  return {view:views.has(view) ? view : "cases-view",stage:stages[stage],cases:stage ? [item] : [],
    tasks:url.searchParams.get("task") === "complete" ? [{id:"capture-task",title:"Siapkan kertas kerja SP2DK",caseId:item.id,
      creatorName:"Akun Panduan",completedByName:"Akun Panduan",completedAt,done:true,steps:[]}] : [],
    client:{id:"capture-client",name:"PT Contoh Panduan",status:"Active",form:"PT",
      pic:"PIC Pajak Contoh",taxPic:"PIC Pajak Contoh",accountingPic:"PIC Akuntansi Contoh",year:2026,month:"December",
      claimStatus:"Billing Ready",obligations:{pph21:{status:"temporary",payableAmount:150000},ppn:{status:"none",payableAmount:0},
        unifikasi:{status:"na"},pph25:{status:"na"},phrpb1:{status:"na"}}}};
}
function htmlFor(url) {
  const scene = sceneFor(url);
  let html = fs.readFileSync(path.join(root,"demo.html"),"utf8").replace(/\r\n/g,"\n");
  function replace(from,to) {
    if (!html.includes(from)) throw new Error("Capture template changed: " + from);
    html = html.replace(from, () => to);
  }
  replace("</head>",`<script>
    window.GuideCaptureScene = ${JSON.stringify(scene)};
    window.WorkspaceDemoFixtures = {
      DEFAULT_CLIENTS:[GuideCaptureScene.client],DEFAULT_TAX_CASES:GuideCaptureScene.cases
    };
    window.addEventListener("submit",event=>event.preventDefault(),true);
    </script></head>`);
  replace('const IS_OFFLINE_DEMO = window.location.protocol === "file:";', "const IS_OFFLINE_DEMO = true;");
  replace('const persistedDemoState = IS_ANNUAL_SHEET_PREVIEW ? null : loadPersistedDemoState();', 'const persistedDemoState = null;');
  replace('myWork: myWorkDemoMode ? createMyWorkDemoTasks() : IS_OFFLINE_DEMO && Array.isArray(persistedDemoState?.ui?.myWork) ? persistedDemoState.ui.myWork : [],', 'myWork: GuideCaptureScene.tasks,');
  replace('monthlyProgress: persistedDemoState?.ui?.monthlyProgress || {},', 'monthlyProgress: {"2026-12":[GuideCaptureScene.client]},');
  replace('activeMonthlyPeriod: persistedDemoState?.ui?.activeMonthlyPeriod || "",', 'activeMonthlyPeriod: "2026-12",');
  replace('if (location.protocol === "file:") {\n      bootstrapProfile', "if (true) {\n      bootstrapProfile");
  replace('{ user: { id: "offline-preview" }, profile: { role: "staff" } }',
    '{ user:{id:"guide-capture"}, profile:{id:"guide-capture",role:"supervisor",display_name:"Akun Panduan",team_division:"Tax Team"} }');
  replace('currentView: myWorkDemoMode ? "my-work-view" : persistedDemoState?.ui?.currentView || "matrix-view",',
    "currentView: GuideCaptureScene.view,");
  replace('text: "Database: loading", className: "database-status-chip is-warning", title: "Loading the current workspace."',
    'text:"Preview: data fiktif",className:"database-status-chip is-demo",title:"Tidak terhubung ke produksi."');
  html = html.replaceAll("Changes save to the database when you leave a cell.","Data fiktif. Tidak ada perubahan di database.");
  replace('function persistDemoState(options = {}) {','function persistDemoState(options = {}) { return;');
  replace('offline:IS_OFFLINE_DEMO,\n        canManage:', "offline:false,\n        canManage:");
  replace('onSave:command => saveCaseWorkflow(item.id, command),',
    'onSave:() => Promise.reject(new Error("Preview panduan hanya untuk tampilan. Tidak ada data disimpan.")),');
  return html;
}
function annualScript() {
  const source = fs.readFileSync(path.join(root,"annual-accounting-sheet-demo.js"),"utf8");
  const start = source.indexOf("  function seed() {");
  const end = source.indexOf("  const state =",start);
  if (start < 0 || end < 0) throw new Error("Annual capture fixture hook moved");
  return source.slice(0,start) + `  function seed() {
    const row = createRow({name: taxMode ? "Subjek SPT Contoh" : "PT Contoh Panduan", groupName:"PT Contoh Panduan"},2025);
    row.progress = "In Process";
    if (!taxMode) {
      row.technicalAdminMonths = [0,1,2,3]; row.dataMonths = [0,1,2,3,4,5]; row.reportPreparationMonths = [0,1];
    }
    return [row];
  }\n` + source.slice(end);
}
function handler(req,res) {
  const send = (code,type,data) => { res.writeHead(code,{...headers,"Content-Type":type}); res.end(data); };
  if (!["GET","HEAD"].includes(req.method)) return send(405,"text/plain","Read-only preview");
  const url = new URL(req.url,"http://127.0.0.1");
  try {
    if (url.pathname === "/" || url.pathname === "/demo.html") return send(200,"text/html; charset=utf-8",htmlFor(url));
    if (url.pathname === "/annual-accounting-sheet-demo.html" && !url.searchParams.has("live")) {
      return send(200,"text/html; charset=utf-8",fs.readFileSync(path.join(root,"annual-accounting-sheet-demo.html")));
    }
    if (url.pathname === "/tax-claim-template.html" && !url.searchParams.has("claimId") && !url.searchParams.has("printId")) {
      const html = fs.readFileSync(path.join(root,"tax-claim-template.html"),"utf8")
        .replace("PT EDEN RESTAURANT EVENTS","PT CONTOH PANDUAN")
        .replaceAll("280.949.176","1.250.000")
        .replace("800.13.48898.00","000.00.00000.00")
        .replace("Denny Wijaya","PIC Contoh");
      return send(200,"text/html; charset=utf-8",html);
    }
    if (url.pathname === "/annual-accounting-sheet-demo.js") return send(200,"text/javascript",annualScript());
    const ext = path.extname(url.pathname);
    const file = path.resolve(root,"."+url.pathname);
    if (!file.startsWith(root + path.sep) || !sizes[ext] || url.pathname.startsWith("/api/") ||
      /fixture|demo-data/i.test(url.pathname) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {
      return send(404,"text/plain","Not available in the capture preview");
    }
    send(200,sizes[ext],req.method === "HEAD" ? "" : fs.readFileSync(file));
  } catch (error) {
    console.error(error.message);
    send(500,"text/plain","Could not render capture preview");
  }
}
if (require.main === module) {
  const port = Number(process.argv[2] || 4178);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Invalid preview port");
  http.createServer(handler).listen(port,"127.0.0.1",() => {
    console.log("Fictional guide capture preview: http://127.0.0.1:" + port + "/demo.html");
  });
}
module.exports = {htmlFor,sceneFor,handler};
