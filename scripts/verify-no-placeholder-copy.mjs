import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cwd } from "node:process";
import { execFileSync } from "node:child_process";

const root = cwd();
const candidates = execFileSync("rg", [
  "--files",
  "app",
  "components",
  "lib",
], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .filter((file) => /\.(tsx?|jsx?)$/.test(file));

const blockedPatterns = [
  /ready for .*integration/i,
  /action is ready/i,
  /Stripe or another payment provider/i,
  /Action completed\./i,
  /Coming soon/i,
];

const failures = [];

for (const file of candidates) {
  const content = readFileSync(join(root, file), "utf8");
  const lines = content.split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const pattern of blockedPatterns) {
      if (pattern.test(line)) {
        failures.push(`${file}:${index + 1}: ${line.trim()}`);
      }
    }
  });
}

if (failures.length > 0) {
  console.error("Placeholder or weak button copy found:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`No placeholder button copy found in ${candidates.length} frontend files.`);
