type Row = Record<string, unknown>;
const record = (v: unknown): v is Row => !!v && typeof v === "object" && !Array.isArray(v);
const line = (v: unknown) => typeof v === "string" && !!v.trim() && v.length <= 1200;
const list = (v: unknown, max: number): v is unknown[] => Array.isArray(v) && v.length > 0 && v.length <= max;
const exact = (v: unknown, size: number) => list(v, size) && v.length === size && v.every(line);

export function validReviewTemplate(t: unknown, requireTen = false): boolean {
  if (!record(t)) return false;
  const ten = exact(t.scale, 10);
  const higher = t.scoreDirection === "higher-is-better";
  if ((higher && !ten) || (requireTen && !higher)) return false;
  return line(t.title) && (ten || (!requireTen && exact(t.scale, 5))) && (exact(t.prompts, 5) || exact(t.prompts, 6))
    && list(t.categories, 30) && t.categories.every(c => record(c) && line(c.title) && line(c.prompt) && line(c.example))
    && list(t.criteria, 80) && t.criteria.every(c => record(c) && line(c.title) && line(c.question)
      && typeof c.short === "boolean" && typeof c.guide === "string" && c.guide.length <= 1200
      && (c.audience === undefined || c.audience === "all" || c.audience === "leader" || c.audience === "supervisor")
      && (ten
        ? Array.isArray(c.anchors) && c.anchors.length === 10
          && c.anchors.every((value, i) => line(value) || (value === "" && ![0,higher ? 5 : 4,9].includes(i)))
        : exact(c.anchors, 3) || exact(c.anchors, 5)))
    && t.criteria.some(c => record(c) && c.short === true && (c.audience === undefined || c.audience === "all"));
}
