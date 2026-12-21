export type ResponseRow = {
  staffId: string;
  scores: (number | null)[];
  notes: string[];
};
export type ReviewResponse = { rows: ResponseRow[]; nominations: string[][]; team: string[] };
export type Member = {
  staff_id: string; name: string; response: ReviewResponse | null; submitted_at: string | null;
  reviewed_at: string | null; feedback: { strengths: string; development: string; advice: string } | null;
};

const text = (v: unknown): v is string => typeof v === "string" && v.length <= 1200;
export const uuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export function reviewCriterionApplies(audience: string | undefined, role: string | null) {
  return !audience || audience === "all" || audience === role;
}

export function parseReviewResponse(input: any, ids: string[], actor: string, criteria: number, categories: number,
  options: { expectation?: boolean; applies?: (staffId: string, index: number) => boolean } = {}): ReviewResponse | null {
  if (!Array.isArray(input?.rows) || input.rows.length !== ids.length) return null;
  const remaining = new Set(ids);
  const rows: ResponseRow[] = [];
  for (const entry of input.rows) {
    if (!remaining.delete(entry?.staffId) || !Array.isArray(entry.scores) || entry.scores.length !== criteria ||
      !entry.scores.every((v: unknown) => v === null || typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 10) ||
      !entry.scores.every((v: unknown, i: number) => v === null || !options.applies || options.applies(entry.staffId,i)) ||
      !Array.isArray(entry.notes) || entry.notes.length !== 3 || !entry.notes.every(text)) return null;
    rows.push({ staffId:entry.staffId, scores:entry.scores, notes:entry.notes });
  }
  if (!Array.isArray(input.nominations) || input.nominations.length !== categories ||
    !input.nominations.every((picks: unknown) => Array.isArray(picks) && picks.length <= 3 &&
      new Set(picks).size === picks.length && picks.every(id => id !== actor && ids.includes(id)))) return null;
  if (!Array.isArray(input.team) || input.team.length !== (options.expectation ? 3 : 2) || !input.team.every(text) ||
    (options.expectation && !input.team[2].trim())) return null;
  return { rows, nominations:input.nominations, team:input.team };
}

export function personalResult(members: Member[], staffId: string, criteria: number, reviewer = false) {
  const subject = members.find(row => row.staff_id === staffId)!;
  const contributors = members.filter(row => row.staff_id !== staffId)
    .flatMap(row => row.response?.rows.filter(r => r.staffId === staffId) ?? []);
  const self = subject.response?.rows.find(row => row.staffId === staffId);
  const scores = Array.from({length:criteria}, (_, i) => {
    const peer = contributors.map(row => row.scores[i]).filter((v): v is number => typeof v === "number");
    return { self:self?.scores[i] ?? null, peer:peer.length < 3 ? null : peer.reduce((sum,val) => sum + val,0) / peer.length };
  });
  return { name:subject.name,scores,feedback:subject.feedback,
    ...(reviewer ? { notes:[0,1,2].map(i => {
      const notes = contributors.map(row => row.notes[i]).filter(note => note.trim());
      return notes.length >= 3 ? notes.sort((a,b) => a.localeCompare(b)) : [];
    }) } : {}) };
}

export function teamRecognition(members: Member[], categories: number) {
  const eligible = new Map(members.map(row => [row.staff_id,row.name]));
  return Array.from({length:categories}, (_, i) => {
    const totals = new Map<string,number>();
    for (const member of members) for (const id of member.response?.nominations[i] ?? [])
      if (eligible.has(id)) totals.set(id,(totals.get(id) ?? 0)+1);
    const qualified = [...totals].filter(([,count]) => count >= 3).sort((a,b) => b[1]-a[1]);
    const tie = qualified.length > 3 && qualified[2][1] === qualified[3][1];
    return qualified.filter(([,count]) => !tie || count > qualified[2][1]).slice(0,3)
      .map(([id]) => eligible.get(id)!).sort((a,b) => a.localeCompare(b,"id"));
  });
}
