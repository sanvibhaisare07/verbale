import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
writeFileSync(
  "public/sw.js",
  readFileSync("scripts/worker.js", "utf8").replace(
    "BUILD_VERSION",
    randomUUID(),
  ),
);
