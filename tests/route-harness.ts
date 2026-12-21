import { readFileSync } from "node:fs";
import vm from "node:vm";
import { randomUUID } from "node:crypto";
import ts from "typescript";

export function loadRoute(file: string, bindings: Record<string, any>) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const context = { exports: {} as Record<string, any>, require(name: string) {
    if (name === "next/server") return bindings[name] || { NextResponse: { json: (body: any, options: any) => ({ body, status: options?.status || 200, headers: options?.headers || {} }) }, after: () => {} };
    if (name in bindings) return bindings[name];
    if (name === "@/lib/monthly-compliance-review" || name === "./monthly-compliance-review.ts") return loadRoute("lib/monthly-compliance-review.ts", bindings);
    if (["@/lib/read-all-pages", "@/lib/workspace-reads", "@/lib/my-work-read", "@/lib/my-work-steps", "@/lib/my-work-reminders", "@/lib/annual-sheet-read", "@/lib/workspace-security", "@/lib/feature-access", "@/lib/client-engagement", "@/lib/case-access", "@/lib/case-progress-page", "@/lib/case-activity"].includes(name)) {
      return loadRoute(`${name.replace("@/", "")}.ts`, {
        "@/lib/access": { isLeadership: (role: string) => ["leader", "supervisor", "partner", "admin"].includes(role) },
        ...bindings
      });
    }
    throw new Error(`Unmocked route dependency ${name}`);
  }, URL, URLSearchParams, Response, Date, Set, Map, File, structuredClone, console, process, crypto: { randomUUID } };
  vm.runInNewContext(compiled, context, { filename: file });
  return context.exports;
}

export const request = (body: any = {}, search = "") => ({ url: `http://test.local/api/operations${search}`, json: async () => body });

export function mockDatabase(tables: Record<string, any[]>) {
  const db = { tables, rpc: async (_name: string, _args: any): Promise<any> => ({data:null,error:{code:"PGRST202",message:"Synthetic missing function"}}), beforeWrite: null as (() => void) | null, from(table: string) {
    let filters: Array<(row: any) => boolean> = [], action = "read", input: any, single = false, bounds: number[] | null = null;
    let draftDescending = false;
    const query: any = {
      select() { return query; }, order(key: string, options?: {ascending?: boolean}) { if (table === "allocation_draft_revisions" && key === "version") draftDescending = options?.ascending === false; return query; }, limit() { return query; },
      range(from: number, to: number) { bounds = [from, to]; return query; },
      not(key: string, _op: string, value: any) { filters.push(row => (row[key] ?? null) !== value); return query; },
      eq(key: string, value: any) { if (/^(latest_completion|my_completion|my_followup|my_task)\./.test(key)) return query; filters.push(row => (table === "client_master" && key === "engagement_type" && row[key] === undefined ? "contract" : row[key]) === value); return query; },
      is(key: string, value: any) { filters.push(row => (row[key] ?? null) === value); return query; },
      in(key: string, values: any[]) { filters.push(row => values.includes(table === "client_master" && key === "engagement_type" && row[key] === undefined ? "contract" : row[key])); return query; },
      gte(key: string, value: any) { filters.push(row => row[key] != null && Date.parse(row[key]) >= Date.parse(value)); return query; },
      gt(key: string, value: number) { filters.push(row => row[key] > value); return query; },
      lt(key: string, value: any) { filters.push(row => row[key] != null && Date.parse(row[key]) < Date.parse(value)); return query; },
      or(expression: string) {
        const parts = expression.split(",").map(item => /^(.*?)\.(eq|gte|is)\.(.*)$/.exec(item));
        filters.push(row => parts.some(part => {
          if (!part) return false;
          const [, key, op, value] = part;
          if (op === "is") return value === "null" && row[key] == null;
          if (op === "gte") return row[key] != null && Date.parse(row[key]) >= Date.parse(value);
          return row[key] === (value === "true" ? true : value === "false" ? false : value);
        })); return query;
      },
      insert(value: any) { action = "insert"; input = value; return query; },
      update(value: any) { action = "update"; input = value; return query; },
      delete() { action = "delete"; return query; },
      upsert(value: any) { action = "upsert"; input = value; return query; },
      maybeSingle() { single = true; return Promise.resolve(run()); }, single() { single = true; return Promise.resolve(run()); },
      then(resolve: any, reject: any) { return Promise.resolve(run()).then(resolve, reject); }
    };
    function run() {
      if (action !== "read" && db.beforeWrite) { const callback = db.beforeWrite; db.beforeWrite = null; callback(); }
      const rows = tables[table] ||= [];
      let result = rows.filter(row => filters.every(filter => filter(row)));
      if (draftDescending) result.sort((a,b) => b.version - a.version);
      if (action === "insert") {
        const added = (Array.isArray(input) ? input : [input]).map(item => ({ id: `test-${rows.length + 1}`, created_at: "2026-09-16T00:00:00Z", updated_at: "2026-09-16T00:00:00Z", ...structuredClone(item) }));
        if (added.some(item => rows.some(row => table === "operational_workspace_state" ? row.scope === item.scope :
          table === "allocation_draft_revisions" ? row.allocation_year === item.allocation_year && row.version === item.version :
          row.id === item.id || item.client_request_id && row.client_request_id === item.client_request_id && row.created_by_profile_id === item.created_by_profile_id))) return { data: null, error: { code: "23505", message: "duplicate" } };
        rows.push(...added); result = added;
      }
      if (action === "update") result.forEach(row => Object.assign(row, structuredClone(input), table === "my_work_tasks" ? { updated_at: `${row.updated_at}+1` } : {}));
      if (action === "delete") for (let index = rows.length - 1; index >= 0; index--) if (result.includes(rows[index])) rows.splice(index, 1);
      if (action === "upsert") { result = Array.isArray(input) ? input : [input]; rows.push(...structuredClone(result)); }
      const count = result.length;
      if (bounds && action === "read") result = result.slice(bounds[0], bounds[1] + 1);
      return { data: structuredClone(single ? result[0] || null : result), count, error: null };
    }
    return query;
  } };
  return db;
}
