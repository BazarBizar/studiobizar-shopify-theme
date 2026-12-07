/**
 * Save / publish audit: every section must survive the round trip the editor does.
 *
 *   1. a new section's defaults pass the strict (write) schema;
 *   2. the same with any ONE key missing — an editor tab opened before a deploy added
 *      a setting still has to save (the "Invalid option" 422);
 *   3. whatever a READ returns (lenient) passes the strict schema again — what the
 *      editor loads must be saveable as it is;
 *   4. the Design value with every part set, and with legacy values, passes.
 *
 *   yarn audit:page-builder-save
 */
import { SECTIONS } from "../lib/page-builder/registry";
import { designSchema } from "../lib/page-builder/design";

const problems: string[] = [];
let tried = 0;

const check = (label: string, ok: boolean, detail?: unknown) => {
  tried += 1;
  if (!ok) problems.push(`${label}${detail ? ` — ${JSON.stringify(detail).slice(0, 220)}` : ""}`);
};

for (const [type, definition] of Object.entries(SECTIONS)) {
  const defaults = definition.defaults() as Record<string, unknown>;

  const whole = definition.strict.safeParse(defaults);
  check(`${type}: defaults pass the strict schema`, whole.success, whole.success ? undefined : whole.error.issues);

  const lists = new Set((definition.fields as readonly { key: string; kind: string }[]).filter((f) => f.kind === "blocks").map((f) => f.key));
  for (const key of Object.keys(defaults)) {
    if (lists.has(key)) continue; // a missing block list is damage, not a setting added later
    const without = { ...defaults };
    delete without[key];
    const result = definition.strict.safeParse(without);
    check(`${type}: saves without "${key}"`, result.success, result.success ? undefined : result.error.issues);
  }

  const read = definition.lenient({});
  const again = definition.strict.safeParse(read);
  check(`${type}: a read of nothing can be saved`, again.success, again.success ? undefined : again.error.issues);

  const readOld = definition.lenient({ ...defaults, notASetting: 1 });
  const againOld = definition.strict.safeParse(readOld);
  check(`${type}: a read drops unknown keys, then saves`, againOld.success, againOld.success ? undefined : againOld.error.issues);
}

for (const [name, value] of [
  ["heading + text + button", { heading: { weight: 700, transform: "uppercase", size: { d: 30 }, color: "#112233" }, text: { weight: 300, size: { d: 16 } }, button: { weight: 700, transform: "uppercase" } }],
  ["animation", { animation: { effect: "bounce-in-left", duration: 900, delay: 200 } }],
  ["legacy animation", { animation: { effect: "up" } }],
  ["empty", {}],
] as const) {
  const result = designSchema.safeParse(value);
  check(`design: ${name} is accepted`, result.success, result.success ? undefined : result.error.issues);
}

if (problems.length) {
  console.log(`\n${problems.length} problem(s) in ${tried} checks:\n`);
  for (const line of problems) console.log(`!  ${line}`);
  process.exit(1);
}
console.log(`${tried} save checks passed.`);
