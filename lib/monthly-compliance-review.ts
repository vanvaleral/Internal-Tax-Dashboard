export const monthlyReviewKey = "_monthlyComplianceReviews";

const months = "January February March April May June July August September October November December".split(" ");
const dayMs = 86_400_000;
const jakartaDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" });
type Row = Record<string, any>;
type Finding = { id: string; client: string; kind: "data" | "billing" | "payment"; state: "late" | "missing"; date: string; days?: number };

function dateOnly(value: unknown) {
  const text = String(value || "").trim();
  const local = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = local ? `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}` : text;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const date = new Date(iso);
  return Number(iso.slice(0, 4)) > 0 && Number.isFinite(+date) && date.toISOString().slice(0, 10) === iso ? iso : "";
}

function recordedDay(value: unknown) {
  if (typeof value !== "string") return "";
  if (!value.includes("T")) return dateOnly(value);
  const date = new Date(value);
  return Number.isFinite(+date) ? jakartaDate.format(date) : "";
}

function monthDetails(period: string) {
  const match = period.match(/^([A-Za-z]+) (\d{4})$/);
  if (!match) return null;
  const month = months.indexOf(match[1]);
  if (month < 0) return null;
  const year = Number(match[2]);
  return {
    key: `${year}-${String(month + 1).padStart(2, "0")}`,
    cutoff: new Date(Date.UTC(year, month + 1, 15)).toISOString().slice(0, 10)
  };
}

// The rollout floor avoids unexpectedly blocking staff over untracked historical periods.
export function pendingMonthlyReview(payload: Row, profileId: string, now = new Date(), fromPeriod = process.env.MONTHLY_REVIEW_START_PERIOD || "2026-12") {
  const today = jakartaDate.format(now);
  const periods = Object.entries(payload).flatMap(([name, rows]) => {
    const details = monthDetails(name);
    return details && details.key >= fromPeriod && details.key <= today.slice(0, 7) && Array.isArray(rows)
      ? [{ name, rows, ...details }] : [];
  }).sort((a, b) => a.key.localeCompare(b.key));

  for (const period of periods) {
    const rows = period.rows.filter(row => row && (row.taxPicSnapshotProfileId || row.taxPicProfileId || row.tax_pic_profile_id) === profileId)
      .map(row => ({ row, items: (Object.values(row.obligations || {}) as Row[]).filter(item => item && item.status !== "na") }))
      .filter(({ items }) => items.length);
    if (!rows.length) continue;
    const completed = rows.filter(({ items }) => items.every(item => dateOnly(item.paidDate) && String(item.receiptNumber || "").trim())).length;
    const phase = completed === rows.length ? "final" : "cutoff";
    if (phase === "cutoff" && today <= period.cutoff) continue;
    const history = payload[monthlyReviewKey]?.[profileId]?.[period.key] || [];
    const previous = new Set(history.flatMap((entry: Row) => entry.findings.map((item: Finding) => item.id)));
    const findings: Finding[] = [];
    for (const { row, items } of rows) {
      const rowId = String(row.databaseId || row.clientId || row.id || row.clientCode || "");
      if (!rowId) continue;
      const add = (kind: Finding["kind"], date: string, days?: number) => {
        const id = JSON.stringify([rowId, kind]);
        if (!previous.has(id)) findings.push({ id, client: String(row.name || row.clientName || row.clientCode || rowId), kind, state: date ? "late" : "missing", date, days });
      };
      const received = recordedDay(row.firstDataReceivedAt);
      const sent = recordedDay(row.firstClaimSentAt);
      if (received > period.cutoff || (!received && today > period.cutoff && row.dataState !== "received")) add("data", received);
      if (received && received <= period.cutoff && sent) {
        const days = (Date.parse(sent) - Date.parse(received)) / dayMs;
        if (days > 5) add("billing", sent, days);
      }
      const payable = items.filter(item => Number(item.payableAmount) > 0);
      const dates = payable.map(item => dateOnly(item.paidDate));
      const late = dates.filter(date => date > period.cutoff).sort().at(-1);
      if (today > period.cutoff && dates.some(date => !date)) add("payment", "");
      else if (late) add("payment", late);
    }
    if (findings.length || (phase === "final" && !history.some((entry: Row) => entry.phase === "final"))) {
      return { period: period.key, label: period.name, cutoff: period.cutoff, phase, total: rows.length, completed, findings };
    }
  }
  return null;
}
