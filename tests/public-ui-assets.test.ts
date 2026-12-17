import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";
import { isPublicUiAsset } from "../lib/public-ui-assets.ts";
import * as featureAccess from "../lib/feature-access.ts";
import * as authSecurity from "../lib/auth-document-security.ts";

test("only reviewed public UI assets bypass auth; data, HTML and extension-lookalike APIs never do", () => {
  for (const path of ["/allocation-report.js","/allocation-sheet.js","/vendor/jspdf.umd.min.js","/fonts/NotoSans-Regular.ttf","/workspace-navigation.js","/management-structure.js","/management-structure.css","/workspace-guide.js","/workspace-guide.css","/workspace-practice.js"]) {
    assert.ok(existsSync(new URL(`../public${path}`,import.meta.url)));
    assert.equal(isPublicUiAsset(path,"GET"),true);assert.equal(isPublicUiAsset(path,"HEAD"),true);assert.equal(isPublicUiAsset(path,"POST"),false);
  }
  assert.equal(isPublicUiAsset("/workspace-guide-audio.js","GET"),true);
  assert.equal(isPublicUiAsset("/workspace-guide-audio.js","POST"),false);
  for (const path of ["/allocation-report.js/private","/fonts/private.json","/api/allocation-report.js"]) assert.equal(isPublicUiAsset(path,"GET"),false);
  for (const path of ["/favicon.svg", "/favicon.ico", "/favicon-32.png", "/manifest.webmanifest", "/icons/app-192.png", "/icons/app-512.png", "/icons/app-maskable-512.png", "/icons/apple-touch-icon.png", "/annual-sheet-live.js", "/annual-accounting-sheet-demo.css", "/submenu-tabs.css", "/vendor/purify.min.js", "/workspace-sync.js", "/my-work-reorder.js", "/my-work-reorder.css", "/case-tax-types.js", "/images/lmats-logo-official.png"]) {
    assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)));
    assert.equal(isPublicUiAsset(path, "GET"), true);
    assert.equal(isPublicUiAsset(path, "HEAD"), true);
    assert.equal(isPublicUiAsset(path, "POST"), false);
  }
  for (const path of ["/", "/dashboard", "/demo.html", "/annual-accounting-sheet-demo.html", "/annual-accounting-sheet-demo.js", "/annual-tax-sheet-config.js", "/annual-accounting-dashboard-preview.js", "/api/annual-sheet", "/api/clients/export", "/api/profile.css", "/api/data.js", "/client-import-template.csv", "/private/data.svg", "/annual-sheet-live.js/extra", "/icons/private.json", "/icons/app-512.png/extra", "/manifest.webmanifest/extra"]) {
    assert.equal(isPublicUiAsset(path, "GET"), false, path);
  }
});

test("middleware delegates exact self-authenticating APIs and the data-free shell, retaining private HTML checks", async () => {
  let clients = 0, authReads = 0, profileReads = 0, user: any = null, active = true;
  const source = readFileSync(new URL("../middleware.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const context = { exports: {} as Record<string, any>, URL, console, process: { env: { NEXT_PUBLIC_SUPABASE_URL: "https://test.invalid", NEXT_PUBLIC_SUPABASE_ANON_KEY: "test" } }, require(name: string) {
    if (name === "./lib/public-ui-assets") return { isPublicUiAsset };
    if (name === "./lib/feature-access") return featureAccess;
    if (name === "./lib/auth-document-security") return authSecurity;
    if (name === "next/server") return { NextResponse: {
      next: () => ({ status: 200, cookies: { set() {} } }),
      redirect: (url: URL) => ({ status: 307, location: url.pathname }),
      json: (body: any, options: any) => ({ body, status: options.status })
    } };
    if (name === "@supabase/ssr") return { createServerClient() {
      clients++;
      return { auth: { async getUser() { authReads++; return { data: { user } }; } }, from() { profileReads++; return { select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: { directory_active: active } }; } }; } };
    } };
    throw new Error(`Unexpected dependency ${name}`);
  } };
  vm.runInNewContext(compiled, context);
  const run = (path: string, workspaceUser = "", method = "GET") => context.exports.middleware({ method, nextUrl: new URL(`https://test.local${path}`), url: `https://test.local${path}`, headers: { get: () => workspaceUser }, cookies: { getAll: () => [] } });
  assert.equal((await run("/annual-sheet-live.js")).status, 200);
  assert.equal((await run("/favicon.svg")).status, 200);
  for (const path of ["/workspace-assets.js","/allocation-sheet.js","/case-report.js","/case-workflow-dashboard.js","/case-workflow-dashboard.css"]) assert.equal((await run(path)).status,200,"reviewed code/style assets do not need Supabase identity or profile reads");
  for (const path of ["/manifest.webmanifest", "/icons/app-192.png", "/icons/app-512.png", "/icons/app-desktop-v2-192.png", "/icons/app-desktop-v2-512.png", "/icons/app-maskable-512.png", "/icons/apple-touch-icon.png", "/favicon-32.png"]) assert.equal((await run(path)).status, 200, "installation assets do not need a session");
  assert.equal((await run("/api/annual-sheet")).status, 200, "annual handler performs fresh user, staff and account checks itself");
  assert.equal((await run("/api/workspace/bootstrap")).status, 200);
  for (const method of ["GET","PATCH","POST"]) assert.equal((await run("/api/clients/allocation/draft","",method)).status,200,"shared draft authenticates its own requests");
  for (const path of ["/api/cases", "/api/cases/workflow", "/api/cases/report"]) assert.equal((await run(path)).status, 200, "exact Cases handlers authenticate themselves");
  assert.equal((await run("/")).status, 200, "root is only a loader and iframe, never private data");
  assert.equal(clients, 0); assert.equal(authReads, 0); assert.equal(profileReads, 0);
  assert.equal((await run("/demo.html")).status, 307);
  assert.equal((await run("/workspace-built.html")).status, 307, "generated production HTML retains verified staff authentication");
  assert.equal((await run("/workspace-demo-fixtures.js")).status, 307, "offline sample data is not a public UI authentication bypass");
  assert.equal((await run("/api/clients")).status, 401);
  assert.equal((await run("/api/annual-sheet/extra")).status, 401);
  assert.equal((await run("/api/workspace/bootstrap/extra")).status, 401);
  assert.equal((await run("/api/clients/allocation/draft/extra","", "PATCH")).status,401);
  assert.equal((await run("/api/clients/allocation","", "POST")).status,401);
  for (const path of ["/api/cases/extra", "/api/cases/report/extra", "/api/cases.css"]) assert.equal((await run(path)).status, 401);
  assert.equal((await run("/api/profile.css")).status, 401);
  user = { id: "current-account" }; active = false;
  assert.equal((await run("/api/clients")).status, 403);
  assert.equal((await run("/annual-accounting-sheet-demo.html")).status, 307);
  active = true;
  assert.equal((await run("/api/clients", "different-account")).status, 409);
  assert.equal((await run("/api/clients", "current-account")).status, 200);
  assert.ok(authReads > 0); assert.ok(profileReads > 0);
});
