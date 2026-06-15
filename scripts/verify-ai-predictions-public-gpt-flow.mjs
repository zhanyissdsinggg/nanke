import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const pagePath = path.join(root, "components", "ai-predictions", "AIPredictionsPage.tsx");
const mobilePagePath = path.join(root, "components", "mobile", "predictions", "MobilePredictionsPage.tsx");
const apiClientPath = path.join(root, "lib", "apiClient.ts");
const queryPath = path.join(root, "lib", "agentPredictionQuery.ts");

const pageSource = fs.readFileSync(pagePath, "utf8");
const mobilePageSource = fs.readFileSync(mobilePagePath, "utf8");
const apiClientSource = fs.readFileSync(apiClientPath, "utf8");
const querySource = fs.readFileSync(queryPath, "utf8");

const failures = [];

if (!apiClientSource.includes("export function fetchSourcedSearchPrediction")) {
  failures.push("lib/apiClient.ts must export fetchSourcedSearchPrediction().");
}

if (!pageSource.includes("fetchSourcedSearchPrediction(trimmedQuery)")) {
  failures.push("AIPredictionsPage must call fetchSourcedSearchPrediction(trimmedQuery) for Generate Preview.");
}

if (!mobilePageSource.includes("fetchSourcedSearchPrediction(trimmedQuery)")) {
  failures.push("MobilePredictionsPage must call fetchSourcedSearchPrediction(trimmedQuery) for Generate Preview.");
}

if (!mobilePageSource.includes("agentResult.cards.slice")) {
  failures.push("MobilePredictionsPage must render structured result cards such as confirmed facts and source checks.");
}

if (!mobilePageSource.includes("Sources:")) {
  failures.push("MobilePredictionsPage must render sourced-search source titles in the result preview.");
}

if (!pageSource.includes('result.answer_type === "gpt_search_prediction_unavailable" ? "Source check"')) {
  failures.push("Unavailable sourced-search results must show a Source check badge, not Report unlocked.");
}

const generateHandlerMatch = pageSource.match(/function handleGenerateAgentPrediction\(\) \{[\s\S]*?\n  \}/);
if (!generateHandlerMatch) {
  failures.push("AIPredictionsPage must keep a handleGenerateAgentPrediction handler.");
} else {
  const handler = generateHandlerMatch[0];
  if (handler.includes("window.location.assign(`/login")) {
    failures.push("Generate Preview must not redirect anonymous users to login.");
  }
  if (handler.includes("chatWithAgent(")) {
    failures.push("Generate Preview must not call /api/agent/chat; use public sourced-search.");
  }
}

const mobileGenerateHandlerMatch = mobilePageSource.match(/function handleGeneratePreview\(\) \{[\s\S]*?\n  \}/);
if (!mobileGenerateHandlerMatch) {
  failures.push("MobilePredictionsPage must keep a handleGeneratePreview handler.");
} else {
  const handler = mobileGenerateHandlerMatch[0];
  if (handler.includes("window.location.assign(`/login")) {
    failures.push("Mobile Generate Preview must not redirect anonymous users to login.");
  }
  if (handler.includes("chatWithAgent(")) {
    failures.push("Mobile Generate Preview must not call /api/agent/chat; use public sourced-search.");
  }
}

const expectedSample = "Predict Argentina vs Algeria opening World Cup 2026 match using current sources";
if (!querySource.includes(expectedSample)) {
  failures.push("Default sourced-search query must use the currently source-confirmed Argentina vs Algeria sample.");
}

const forbiddenDefaultSample = "Predict Argentina vs Mexico with current sources";
if (pageSource.includes(forbiddenDefaultSample) || mobilePageSource.includes(forbiddenDefaultSample) || querySource.includes(forbiddenDefaultSample)) {
  failures.push("AI prediction defaults/placeholders must not use the stale Argentina vs Mexico sample.");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("AI Predictions public GPT flow verification passed.");
