import { readFileSync } from "node:fs";
export function checkAssignments(items) {
  const baseline = new Set(
    readFileSync("content/assignments.tsv", "utf8").trim().split(/\r?\n/),
  );
  for (const item of items) {
    const line = [item.previousId || item.id, item.kind, item.day].join("\t");
    if (!baseline.delete(line))
      throw Error(
        "Unrecognised, moved or duplicated assignment " +
          line +
          ". Migrate existing progress before publishing.",
      );
  }
  if (baseline.size)
    throw Error("Assignments removed: " + [...baseline].slice(0, 5).join(", "));
}
