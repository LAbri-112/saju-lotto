import { readFileSync } from "node:fs";

export function installedUiRelease() {
  const worker = readFileSync("service-worker.js", "utf8");
  const match = worker.match(/\bCACHE_NAME\s*=\s*["']saju-lotto-v(\d+)["']/);
  if (!match) throw new Error("Cannot identify the installed service-worker UI release.");
  return Number(match[1]);
}
