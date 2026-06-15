import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cwd } from "node:process";
import { execFileSync } from "node:child_process";

const root = cwd();
const files = execFileSync("rg", ["--files", "app", "components"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .filter((file) => /\.(tsx?|jsx?)$/.test(file));

const failures = [];

for (const file of files) {
  const lines = readFileSync(join(root, file), "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("<FeedbackButton") && trimmed.includes(">") && !trimmed.includes("onClick=")) {
      failures.push(`${file}:${index + 1}: ${trimmed}`);
    }
  });
}

if (failures.length > 0) {
  console.error("Passive FeedbackButton instances found:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`No passive single-line FeedbackButton instances found in ${files.length} frontend files.`);
