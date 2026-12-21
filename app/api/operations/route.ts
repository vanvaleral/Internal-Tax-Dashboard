import { NextResponse } from "next/server";
import { currentActor, isLeadership } from "@/lib/access";
import { canAccessMonthlyRow, clientIdentifier, mergeWorkspace, scopedWorkspace } from "@/lib/workspace-security";
import { validateMonthlyPatch } from "@/lib/monthly-patch-validation";
import { readOperations } from "@/lib/workspace-reads";
import { MONTHLY_ENGAGEMENT_TYPES } from "@/lib/client-engagement";
import { monthlyReviewKey, pendingMonthlyReview } from "@/lib/monthly-compliance-review";

const scopes = new Set(["monthly_compliance", "annual_accounting", "annual_tax"]);

async function submitMonthlyReview(actor: Exclude<Awaited<ReturnType<typeof currentActor>>, { error: unknown }>, body: Record<string, unknown>) {
  if (!body.reasons || typeof body.reasons !== "object" || Array.isArray(body.reasons)) {
    return NextResponse.json({ error: "Reasons must be provided." }, { status: 400 });
  }
  const reasons = body.reasons as Record<string, unknown>;
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: current, error: readError } = await actor.admin.from("operational_workspace_state").select("payload, version")
      .eq("scope", "monthly_compliance").maybeSingle();
    if (readError) return NextResponse.json({ error: "Monthly review could not be loaded." }, { status: 500 });
    const payload = structuredClone(current?.payload || {});
    const review = pendingMonthlyReview(payload, actor.profile.id);
    if (!review || review.period !== body.period || review.phase !== body.phase ||
      review.findings.length !== Object.keys(reasons).length || review.findings.some(item => !Object.hasOwn(reasons, item.id))) {
      return NextResponse.json({ error: "The pending review changed.", review }, { status: 409 });
    }
    if (review.findings.some(item => typeof reasons[item.id] !== "string" || !(reasons[item.id] as string).trim() || (reasons[item.id] as string).length > 1000)) {
      return NextResponse.json({ error: "Every finding requires a reason of up to 1000 characters." }, { status: 400 });
    }
    const submissions = payload[monthlyReviewKey] ||= {};
    const own = submissions[actor.profile.id] ||= {};
    const history = own[review.period] ||= [];
    const now = new Date().toISOString();
    history.push({ ...review, submittedAt: now, findings: review.findings.map(item => ({ ...item, reason: (reasons[item.id] as string).trim() })) });
    const version = Number(current?.version || 0) + 1;
    const { data: saved, error } = await actor.admin.from("operational_workspace_state")
      .update({ payload, version, updated_at: now, updated_by_profile_id: actor.profile.id })
      .eq("scope", "monthly_compliance").eq("version", current?.version || 0).select("version").maybeSingle();
    if (error) return NextResponse.json({ error: "Monthly review could not be saved." }, { status: 500 });
    if (!saved) continue;
    await actor.admin.from("operational_workspace_audit").insert({ scope: "monthly_compliance", version, actor_profile_id: actor.profile.id, action: `submitted_review:${review.period}:${review.phase}` });
    return NextResponse.json({ review: pendingMonthlyReview(payload, actor.profile.id), version });
  }
  return NextResponse.json({ error: "The workspace is busy. Try submitting again." }, { status: 503 });
}

function periodDetails(value: unknown) {
  const match = String(value || "").match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (!match) return null;
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  return {
    key: new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleString("en-US", { month: "long", timeZone: "UTC" }) + ` ${year}`,
    month: new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleString("en-US", { month: "long", timeZone: "UTC" }),
    year
  };
}

function monthlySnapshotRow(client: Record<string, any>, period: NonNullable<ReturnType<typeof periodDetails>>, actor: { id: string; full_name: string; display_name: string | null }) {
  const enabled = (value: unknown) => value ? {
    status: "awaiting", receiptNumber: "", revisionRequired: false, quickNotes: "", payableAmount: 0,
    taxBreakdown: "", billingCode: "", kapkjs: "", expirationDate: "", paymentDate: "", ntpn: "", reported: false
  } : { status: "na", receiptNumber: "", revisionRequired: false, quickNotes: "", payableAmount: 0, taxBreakdown: "", billingCode: "", kapkjs: "", expirationDate: "", paymentDate: "", ntpn: "", reported: false };
  const code = String(client.client_code || "");
  const generatedAt = new Date().toISOString();
  return {
    id: /^CL-\d+$/i.test(code) ? `client-${code.slice(3)}` : `client-db-${client.id}`,
    databaseId: client.id,
    clientCode: code,
    name: client.legal_name || "",
    businessForm: client.company_form || "",
    npwp: client.npwp || "",
    industry: client.industry || "Other",
    address: client.address || "",
    clientStatus: client.status || "Active",
    engagementType:client.engagement_type || "contract",
    taxPic: client.tax_pic_name || "",
    accountingPic: client.accounting_pic_name || "",
    partner: client.partner_name || "",
    supervisor: client.supervisor_name || "",
    taxPicProfileId: client.tax_pic_profile_id || null,
    accountingPicProfileId: client.accounting_pic_profile_id || null,
    taxPicSnapshot: client.tax_pic_name || "",
    accountingPicSnapshot: client.accounting_pic_name || "",
    taxPicSnapshotProfileId: client.tax_pic_profile_id || null,
    accountingPicSnapshotProfileId: client.accounting_pic_profile_id || null,
    generatedByProfileId: actor.id,
    generatedByName: actor.display_name || actor.full_name,
    generatedAt,
    servicePackage: client.service_package || "Monthly + Annual",
    engagementStart: client.engagement_start || "",
    engagementEnd: client.engagement_end || "",
    contractStartedAt: client.contract_started_at || "",
    taxOfficeRegion: client.tax_office_region || "Lainnya",
    notes: client.notes || "",
    serviceFee: client.engagement_type === "free_of_charge" ? 0 : Number(client.monthly_fee || 0),
    annualFee: client.engagement_type === "free_of_charge" ? 0 : Number(client.annual_fee || 0),
    month: period.month,
    year: period.year,
    dataState: "missing",
    followUpCount: 0,
    claimStatus: "Draft",
    paymentStatus: "Not Started",
    billingUploaded: false,
    lastUpdated: "",
    obligations: {
      pph21: enabled(client.has_pph21), unifikasi: enabled(client.has_unifikasi), pph25: enabled(client.has_pph25_pp55),
      phrpb1: enabled(client.has_pb1), ppn: enabled(client.has_ppn)
    }
  };
}

export async function GET(request: Request) {
  const actor = await currentActor();
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status });
  const params = new URL(request.url).searchParams;
  if (params.get("review") === "1") {
    const { data, error } = await actor.admin.from("operational_workspace_state").select("payload").eq("scope", "monthly_compliance").maybeSingle();
    if (error) return NextResponse.json({ error: "Monthly review could not be loaded." }, { status: 500 });
    return NextResponse.json({ review: pendingMonthlyReview(data?.payload || {}, actor.profile.id) }, { headers: { "Cache-Control": "private, no-store" } });
  }
  try { return NextResponse.json(await readOperations(actor, params.get("scope"))); }
  catch (error) { return NextResponse.json({ error: (error as Error).message }, { status: 500 }); }
}

export async function POST(request: Request) {
  const actor = await currentActor();
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status });
  const body = await request.json().catch(() => ({}));
  if (body.action === "submit-monthly-review") return submitMonthlyReview(actor, body);
  if (["preview-annual-accounting", "generate-annual-accounting"].includes(String(body.action || ""))) {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) return NextResponse.json({ error: "Choose a valid annual tax year." }, { status: 400 });
    const { data: assignedClients, error: clientsError } = await actor.admin.from("client_master")
      .select("id, client_code, legal_name, company_form, accounting_pic_name, accounting_pic_profile_id, tax_pic_name, tax_pic_profile_id")
      .eq("status", "Active").order("legal_name");
    if (clientsError) return NextResponse.json({ error: clientsError.message }, { status: 500 });
    const eligible = (assignedClients || []).filter(client => client.accounting_pic_profile_id && (isLeadership(actor.profile.role) || client.accounting_pic_profile_id === actor.profile.id));
    const { data: current, error: currentError } = await actor.admin.from("operational_workspace_state")
      .select("payload, version").eq("scope", "annual_accounting").maybeSingle();
    if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
    const rows = Array.isArray(current?.payload) ? current.payload as Record<string, any>[] : [];
    const existing = new Set(rows.filter(row => !row.deletedAt && Number(row.taxYear) === year && row.clientId).map(row => String(row.clientId)));
    const candidates = eligible.filter(client => !existing.has(String(client.id)));
    if (body.action === "preview-annual-accounting") return NextResponse.json({ year, assigned: eligible.length, alreadyGenerated: eligible.length - candidates.length, clients: candidates.map(client => ({ id: client.id, name: client.legal_name, accountingPic: client.accounting_pic_name || "", taxPic: client.tax_pic_name || "" })) });
    if (!candidates.length) return NextResponse.json({ year, created: 0, alreadyGenerated: eligible.length });
    const created = candidates.map(client => {
      const annualWorkId = crypto.randomUUID();
      return {
        id: `annual-acc-${annualWorkId}`, annualWorkId, clientId: client.id, clientName: client.legal_name,
        taxYear: year, contractType: "Contract", priority: 2, accountingStatus: "NIHIL", progress: "Data Request",
        result: "-", risk: "Watch", businessType: client.company_form || "Badan", assist: "-",
        accountingPic: client.accounting_pic_name || "", accountingPicProfileId: client.accounting_pic_profile_id,
        taxPic: client.tax_pic_name || "", taxPicProfileId: client.tax_pic_profile_id,
        notes: "", isNew: false, deadline: "-", lapor: "-", ntpe: "-", paymentAmount: "", paymentDate: "",
        paymentNtpn: "", reported: false, technicalAdminMonths: [], dataMonths: [], reportPreparationMonths: [], changeLog: []
      };
    });
    const nextVersion = (current?.version || 0) + 1;
    const nextState = { scope: "annual_accounting", payload: [...rows, ...created], version: nextVersion, updated_by_profile_id: actor.profile.id, updated_at: new Date().toISOString() };
    const save = current
      ? await actor.admin.from("operational_workspace_state").update(nextState).eq("scope", "annual_accounting").eq("version", current.version).select("scope, payload, version, updated_at").maybeSingle()
      : await actor.admin.from("operational_workspace_state").insert(nextState).select("scope, payload, version, updated_at").maybeSingle();
    if (save.error?.code === "23505" || !save.data && !save.error) return NextResponse.json({ error: "Annual work changed in another session. Review the updated list and retry.", code: "VERSION_CONFLICT" }, { status: 409 });
    if (save.error) return NextResponse.json({ error: save.error.message }, { status: 500 });
    if (!save.data) return NextResponse.json({ error: "Annual work was not saved." }, { status: 500 });
    await actor.admin.from("operational_workspace_audit").insert({ scope: "annual_accounting", version: nextVersion, actor_profile_id: actor.profile.id, action: `generated_year:${year}:${created.length}` });
    const allowed = new Set(eligible.flatMap(client => [client.id, client.client_code, client.legal_name]));
    return NextResponse.json({ data: { ...save.data, payload: scopedWorkspace("annual_accounting", save.data.payload, allowed, actor.profile.id, isLeadership(actor.profile.role)) }, year, created: created.length, alreadyGenerated: eligible.length - created.length });
  }
  const period = periodDetails(body.period);
  if (!period || !["preview-monthly-period", "generate-monthly-period"].includes(String(body.action || ""))) {
    return NextResponse.json({ error: "A valid monthly period is required." }, { status: 400 });
  }

  // A normal Tax PIC may generate only their own workload. Leadership can
  // deliberately choose an active Tax Team member when generating on behalf
  // of the team, while the snapshot continues to record who performed it.
  const requestedProfileId = String(body.targetProfileId || "").trim();
  const generatingForAnotherPic = Boolean(requestedProfileId && requestedProfileId !== actor.profile.id);
  if (generatingForAnotherPic && !isLeadership(actor.profile.role)) {
    return NextResponse.json({ error: "Only leadership can generate a month for another Tax PIC." }, { status: 403 });
  }
  const targetProfileId = requestedProfileId || actor.profile.id;
  const { data: targetProfile, error: targetError } = await actor.admin
    .from("staff_profiles")
    .select("id, full_name, display_name, team_division, directory_active")
    .eq("id", targetProfileId)
    .maybeSingle();
  if (targetError || !targetProfile) return NextResponse.json({ error: targetError?.message || "Selected Tax PIC was not found." }, { status: 400 });
  if (targetProfile.directory_active === false || targetProfile.team_division !== "Tax Team") {
    return NextResponse.json({ error: "Choose an active Tax Team PIC before generating a month." }, { status: 400 });
  }

  const { data: assignedClients, error: clientsError } = await actor.admin
    .from("client_master")
    .select("id, client_code, legal_name, company_form, npwp, industry, address, status, engagement_type, tax_pic_name, accounting_pic_name, partner_name, supervisor_name, tax_pic_profile_id, accounting_pic_profile_id, service_package, engagement_start, engagement_end, contract_started_at, tax_office_region, notes, monthly_fee, annual_fee, has_pph21, has_unifikasi, has_pph25_pp55, has_pb1, has_ppn")
    .eq("status", "Active")
    .in("engagement_type", [...MONTHLY_ENGAGEMENT_TYPES])
    .eq("tax_pic_profile_id", targetProfileId)
    .order("legal_name");
  if (clientsError) return NextResponse.json({ error: clientsError.message }, { status: 500 });

  const { data: current, error: currentError } = await actor.admin
    .from("operational_workspace_state")
    .select("payload, version")
    .eq("scope", "monthly_compliance")
    .maybeSingle();
  if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
  const existingPayload = current?.payload && typeof current.payload === "object" && !Array.isArray(current.payload)
    ? current.payload as Record<string, unknown>
    : {};
  const existingRows = Array.isArray(existingPayload[period.key]) ? existingPayload[period.key] as Record<string, unknown>[] : [];
  const existingClientIds = new Set(existingRows.map((row) => String(row.databaseId || row.clientId || "")));
  const candidates = (assignedClients || []).filter((client) => !existingClientIds.has(String(client.id)));

  if (body.action === "preview-monthly-period") {
    return NextResponse.json({
      period: period.key,
      taxPic: targetProfile.display_name || targetProfile.full_name,
      assigned: (assignedClients || []).length,
      alreadyGenerated: (assignedClients || []).length - candidates.length,
      clients: candidates.map((client) => ({ id: client.id, code: client.client_code, name: client.legal_name, taxPic: client.tax_pic_name, accountingPic: client.accounting_pic_name }))
    });
  }

  const createdRows = candidates.map((client) => monthlySnapshotRow(client, period, actor.profile));
  const nextPayload = { ...existingPayload, [period.key]: [...existingRows, ...createdRows] };
  const nextVersion = (current?.version || 0) + 1;
  const nextState = {
    scope: "monthly_compliance", payload: nextPayload, version: nextVersion,
    updated_by_profile_id: actor.profile.id, updated_at: new Date().toISOString()
  };
  const saveResult = current
    ? await actor.admin.from("operational_workspace_state").update(nextState).eq("scope", "monthly_compliance").eq("version", current.version).select("scope, payload, version, updated_at").maybeSingle()
    : await actor.admin.from("operational_workspace_state").insert(nextState).select("scope, payload, version, updated_at").maybeSingle();
  const { data: saved, error: saveError } = saveResult;
  if (saveError) return NextResponse.json({ error: saveError.message }, { status: 500 });
  if (!saved) return NextResponse.json({ error: "This month was generated in another session. Check the latest queue, then retry if your assigned clients are still missing.", code: "VERSION_CONFLICT" }, { status: 409 });
  await actor.admin.from("operational_workspace_audit").insert({
    scope: "monthly_compliance", version: nextVersion, actor_profile_id: actor.profile.id,
    action: `generated_month:${period.key}:${createdRows.length}`
  });
  const legacyAllowed = new Set((assignedClients || []).flatMap((client) => [client.id, client.client_code, client.legal_name]));
  return NextResponse.json({
    data: { ...saved, payload: scopedWorkspace("monthly_compliance", saved.payload, legacyAllowed, actor.profile.id, isLeadership(actor.profile.role)) },
    period: period.key,
    taxPic: targetProfile.display_name || targetProfile.full_name,
    created: createdRows.length,
    alreadyGenerated: (assignedClients || []).length - createdRows.length
  });
}

export async function PUT(request: Request) {
  const actor = await currentActor();
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status });
  const body = await request.json();
  const scope = String(body.scope || "");
  const version = Number(body.version || 0);
  if (!scopes.has(scope) || !body.payload || typeof body.payload !== "object") return NextResponse.json({ error: "A valid scope and payload are required." }, { status: 400 });
  if (scope !== "monthly_compliance") return NextResponse.json({ error: "Annual work now uses field-level saves. Reload and use the annual control sheet.", code: "ANNUAL_SHEET_REQUIRED" }, { status: 409 });
  const { data: current, error: currentError } = await actor.admin.from("operational_workspace_state").select("payload, version").eq("scope", scope).maybeSingle();
  if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
  let allowed = new Set<string>();
  if (!isLeadership(actor.profile.role)) {
    const { data: clients, error } = await actor.admin.from("client_master").select("id, client_code, legal_name").or(`tax_pic_profile_id.eq.${actor.profile.id},accounting_pic_profile_id.eq.${actor.profile.id}`);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    allowed = new Set((clients || []).flatMap((client) => [client.id, client.client_code, client.legal_name]));
  }
  const serialize = (row: any) => row ? { ...row, payload: scopedWorkspace(scope, row.payload, allowed, actor.profile.id, isLeadership(actor.profile.role)) } : null;
  if (version !== (current?.version || 0)) return NextResponse.json({ error: "This workspace changed in another session. Your edits are retained; reload and reconcile before retrying.", code: "VERSION_CONFLICT", latest: serialize(current) }, { status: 409 });
  if (scope !== "monthly_compliance" && Array.isArray(body.payload)) {
    const storedRows = Array.isArray(current?.payload) ? current.payload as Record<string, any>[] : [];
    const fields = [["accountingPicProfileId", "accountingPic"], ["taxPicProfileId", "taxPic"], ["reportPicProfileId", "reportPic"]] as const;
    const changedAssignments = (body.payload as Record<string, any>[]).filter((row) => {
      if (!row?.annualWorkId) return false;
      const previous = storedRows.find((item) => item.annualWorkId === row.annualWorkId);
      return !previous || fields.some(([id, name]) => row[id] !== previous[id] || row[name] !== previous[name]);
    });
    if (changedAssignments.length) {
      const { data: staff, error } = await actor.admin.from("staff_profiles").select("id, display_name, full_name, directory_active").eq("directory_active", true);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      const byId = new Map((staff || []).map((person) => [person.id, person]));
      for (const row of changedAssignments) for (const [idField, nameField] of fields) {
        const id = String(row[idField] || "");
        const name = String(row[nameField] || "").trim().toLowerCase();
        if (!id && !name) continue;
        const person = byId.get(id);
        if (!person || ![person.display_name, person.full_name].some((label) => String(label || "").trim().toLowerCase() === name)) {
          return NextResponse.json({ error: "Annual PIC must match an active staff directory entry." }, { status: 400 });
        }
      }
    }
  }
  let payload;
  try { payload = mergeWorkspace(scope, current?.payload, body.payload, allowed, actor.profile.id, isLeadership(actor.profile.role)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid workspace." }, { status: 400 }); }
  const nextVersion = (current?.version || 0) + 1;
  const nextState = { scope, payload, version: nextVersion, updated_by_profile_id: actor.profile.id, updated_at: new Date().toISOString() };
  const { data, error } = current
    ? await actor.admin.from("operational_workspace_state").update(nextState).eq("scope", scope).eq("version", current.version).select("scope, payload, version, updated_at").maybeSingle()
    : await actor.admin.from("operational_workspace_state").insert(nextState).select("scope, payload, version, updated_at").maybeSingle();
  if (!data && (!error || error.code === "23505")) return NextResponse.json({ error: "Another session saved first. Your local edits have not been overwritten.", code: "VERSION_CONFLICT" }, { status: 409 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await actor.admin.from("operational_workspace_audit").insert({ scope, version: nextVersion, actor_profile_id: actor.profile.id, action: "updated" });
  return NextResponse.json({ data: serialize(data) });
}

const monthlyRowFields = new Set(["dataState", "followUpCount", "lastUpdated", "notes", "claimStatus", "paymentStatus"]);
const monthlyObligationFields = new Set(["status", "payableAmount", "paidDate", "paidDateDraft", "receiptNumber", "taxBreakdown", "requestedAt", "reported", "billingCreated", "quickNotes", "revisionRequired"]);

export async function PATCH(request: Request) {
  const actor = await currentActor();
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status });
  const body = await request.json().catch(() => ({}));
  const period = String(body.period || "").trim();
  const rowId = String(body.rowId || "").trim();
  const changes = body.changes && typeof body.changes === "object" && !Array.isArray(body.changes) ? body.changes as Record<string, any> : null;
  if (!period || !rowId || !changes) return NextResponse.json({ error: "A period, client row, and changes are required." }, { status: 400 });
  const requestAll = body.action === "request-all-data";
  try { validateMonthlyPatch(changes); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid monthly change." }, { status: 400 }); }

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: current, error: readError } = await actor.admin.from("operational_workspace_state").select("payload, version").eq("scope", "monthly_compliance").maybeSingle();
    if (readError) return NextResponse.json({ error: readError.message }, { status: 500 });
    const payload = current?.payload && typeof current.payload === "object" && !Array.isArray(current.payload) ? structuredClone(current.payload) as Record<string, any> : {};
    const rows = Array.isArray(payload[period]) ? payload[period] as Record<string, any>[] : [];
    const index = rows.findIndex((row) => clientIdentifier(row) === rowId || String(row.id || "") === rowId);
    if (index < 0) return NextResponse.json({ error: "The monthly client row was not found." }, { status: 404 });
    if (!isLeadership(actor.profile.role) && !canAccessMonthlyRow(rows[index], actor.profile.id, new Set())) return NextResponse.json({ error: "You are not assigned to this monthly client row." }, { status: 403 });

    const nextRow = structuredClone(rows[index]);
    const now = new Date().toISOString();
    if (requestAll) {
      if (changes.dataState !== "requesting" || typeof changes.lastUpdated !== "string" || typeof changes.followUpCount !== "number" || Object.keys(changes).some(key => !["dataState","lastUpdated","followUpCount"].includes(key))) return NextResponse.json({ error: "Invalid data request." }, { status: 400 });
      const date = now.slice(0, 10);
      for (const key of ["pph21", "unifikasi", "pph25", "phrpb1", "ppn"]) {
        const item = nextRow.obligations?.[key];
        if (item && item.status !== "na" && !item.requestedAt && !item.reported && !item.billingCreated && !item.receiptNumber && !item.paidDate && !(Number(item.payableAmount || 0) > 0)) item.requestedAt = date;
      }
      nextRow.followUpCount = Math.max(Number(nextRow.followUpCount || 0), changes.followUpCount);
    }
    for (const [field, value] of Object.entries(changes)) {
      if (requestAll && field === "followUpCount") continue;
      if (field === "obligations" && value && typeof value === "object" && !Array.isArray(value)) {
        for (const [key, obligationChanges] of Object.entries(value as Record<string, any>)) {
          if (!nextRow.obligations?.[key] || !obligationChanges || typeof obligationChanges !== "object") continue;
          const item = nextRow.obligations[key];
          if (Object.hasOwn(obligationChanges, "billingCreated") && item.status === "na") return NextResponse.json({ error: "This tax obligation is not applicable." }, { status: 400 });
          if (item.status !== "na" && Number(obligationChanges.payableAmount) > 0) item.firstCalculatedAt ||= now;
          if (obligationChanges.billingCreated === true) item.firstBillingCreatedAt ||= now;
          for (const [obligationField, obligationValue] of Object.entries(obligationChanges)) {
            if (monthlyObligationFields.has(obligationField)) nextRow.obligations[key][obligationField] = obligationValue;
          }
        }
      } else if (monthlyRowFields.has(field)) nextRow[field] = value;
    }
    if (requestAll) nextRow.firstDataRequestedAt ||= now;
    if (changes.dataState === "received") nextRow.firstDataReceivedAt ||= now;
    if (changes.claimStatus === "Sent to Client") nextRow.firstClaimSentAt ||= now;
    rows[index] = nextRow;
    payload[period] = rows;
    const nextVersion = (current?.version || 0) + 1;
    const { data, error } = await actor.admin.from("operational_workspace_state")
      .update({ payload, version: nextVersion, updated_by_profile_id: actor.profile.id, updated_at: new Date().toISOString() })
      .eq("scope", "monthly_compliance").eq("version", current?.version || 0)
      .select("version").maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) continue;
    await actor.admin.from("operational_workspace_audit").insert({ scope: "monthly_compliance", version: nextVersion, actor_profile_id: actor.profile.id, action: `patched_row:${period}:${rowId}` });
    return NextResponse.json({ data: { row: nextRow, version: data.version } });
  }
  return NextResponse.json({ error: "The row is busy. Please retry the edit.", code: "RETRY_REQUIRED" }, { status: 409 });
}

export async function DELETE(request: Request) {
  const actor = await currentActor();
  if ("error" in actor) return NextResponse.json({ error: actor.error }, { status: actor.status });
  const body = await request.json().catch(() => ({}));
  const period = String(body.period || "").trim();
  const version = Number(body.version || 0);
  const rowIds = new Set(Array.isArray(body.rowIds) ? body.rowIds.map((value: unknown) => String(value)) : []);
  if (!period || !rowIds.size) return NextResponse.json({ error: "Select at least one generated client row." }, { status: 400 });

  const { data: current, error: currentError } = await actor.admin.from("operational_workspace_state").select("payload, version").eq("scope", "monthly_compliance").maybeSingle();
  if (currentError) return NextResponse.json({ error: currentError.message }, { status: 500 });
  if (!current || version !== current.version) return NextResponse.json({ error: "The active queue changed in another session. Reload it and select the rows again.", code: "VERSION_CONFLICT" }, { status: 409 });
  const payload = current.payload && typeof current.payload === "object" && !Array.isArray(current.payload) ? current.payload as Record<string, unknown> : {};
  const rows = Array.isArray(payload[period]) ? payload[period] as Record<string, any>[] : [];
  const removable = rows.filter((row) => rowIds.has(clientIdentifier(row)) || rowIds.has(String(row.id || "")));
  if (!removable.length) return NextResponse.json({ error: "The selected generated rows were not found." }, { status: 404 });
  if (!isLeadership(actor.profile.role) && removable.some((row) => !canAccessMonthlyRow(row, actor.profile.id, new Set()))) {
    return NextResponse.json({ error: "You may permanently delete only rows assigned to you." }, { status: 403 });
  }

  const removedKeys = new Set(removable.flatMap((row) => [clientIdentifier(row), String(row.id || "")]).filter(Boolean));
  const nextPayload = { ...payload, [period]: rows.filter((row) => !removedKeys.has(clientIdentifier(row)) && !removedKeys.has(String(row.id || ""))) };
  const nextVersion = current.version + 1;
  const { data, error } = await actor.admin.from("operational_workspace_state")
    .update({ payload: nextPayload, version: nextVersion, updated_by_profile_id: actor.profile.id, updated_at: new Date().toISOString() })
    .eq("scope", "monthly_compliance").eq("version", current.version)
    .select("scope, payload, version, updated_at").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Another session updated the queue first. Reload it and select the rows again.", code: "VERSION_CONFLICT" }, { status: 409 });
  await actor.admin.from("operational_workspace_audit").insert({ scope: "monthly_compliance", version: nextVersion, actor_profile_id: actor.profile.id, action: `permanent_delete:${period}:${removable.length}` });
  return NextResponse.json({ data: { ...data, payload: scopedWorkspace("monthly_compliance", data.payload, new Set(), actor.profile.id, isLeadership(actor.profile.role)) }, deleted: removable.length });
}
