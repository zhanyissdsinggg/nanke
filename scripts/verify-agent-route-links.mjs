import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const requiredFiles = [
  "app/account/page.tsx",
  "app/report/[reportId]/page.tsx",
  "app/standards/page.tsx",
  "app/press/page.tsx",
  "app/careers/page.tsx",
  "app/privacy/page.tsx",
  "app/terms/page.tsx",
  "app/blog/page.tsx",
  "app/contact/page.tsx",
  "app/help/page.tsx",
];

const missingFiles = requiredFiles.filter((file) => !existsSync(join(root, file)));

const apiClient = readFileSync(join(root, "lib/apiClient.ts"), "utf8");
const mockData = readFileSync(join(root, "lib/mockData.ts"), "utf8");
const mobileFeaturedMatchCard = readFileSync(join(root, "components/mobile/home/MobileFeaturedMatchCard.tsx"), "utf8");
const mobileMatchCard = readFileSync(join(root, "components/mobile/matches/MobileMatchCard.tsx"), "utf8");
const aiPredictionsPage = readFileSync(join(root, "components/ai-predictions/AIPredictionsPage.tsx"), "utf8");
const mobilePredictionsPage = readFileSync(join(root, "components/mobile/predictions/MobilePredictionsPage.tsx"), "utf8");
const compactAuthCard = readFileSync(join(root, "components/auth/CompactAuthCard.tsx"), "utf8");
const checkoutPage = readFileSync(join(root, "app/checkout/page.tsx"), "utf8");
const rootLayout = readFileSync(join(root, "app/layout.tsx"), "utf8");
const aboutPage = readFileSync(join(root, "app/about/page.tsx"), "utf8");
const aiPredictionsRoute = readFileSync(join(root, "app/ai-predictions/page.tsx"), "utf8");
const proReportsPage = readFileSync(join(root, "app/pro-reports/page.tsx"), "utf8");
const statsPage = readFileSync(join(root, "app/stats/page.tsx"), "utf8");
const loginPage = readFileSync(join(root, "app/login/page.tsx"), "utf8");
const signupPage = readFileSync(join(root, "app/signup/page.tsx"), "utf8");
const secondaryLayout = readFileSync(join(root, "components/secondary/SecondaryLayout.tsx"), "utf8");
const siteHeader = readFileSync(join(root, "components/SiteHeader.tsx"), "utf8");
const liveCenterHeader = readFileSync(join(root, "components/live-center/LiveCenterHeader.tsx"), "utf8");
const homeHeader = readFileSync(join(root, "components/Header.tsx"), "utf8");
const missingExports = [
  "fetchAgentReports",
  "fetchAgentReport",
].filter((name) => !apiClient.includes(`function ${name}`));

const hasGlobalLoopbackDefault = apiClient.includes('?? "http://127.0.0.1:8000"');
const hasFakeHighConfidenceDefault = /\{ value: "2", label: "High Confidence Picks"/.test(mockData);
const mobileButtonsMissingActions = !mobileFeaturedMatchCard.includes("onClick=") || !mobileMatchCard.includes("onClick=");
const aiPredictionMissingMatchParam = !aiPredictionsPage.includes("useSearchParams") || !aiPredictionsPage.includes('searchParams.get("match")');
const aiPredictionDropsCurrentNext = aiPredictionsPage.includes('encodeURIComponent("/ai-predictions")');
const aiPredictionHasStaleFranceDefault = aiPredictionsPage.includes('useState("Predict Argentina vs France with current sources")');
const mobilePredictionMissingAgentPanel = !mobilePredictionsPage.includes("fetchSourcedSearchPrediction") || !mobilePredictionsPage.includes("Generate Preview");
const authModeSwitchDropsNext = compactAuthCard.includes('href={isLogin ? "/signup" : "/login"}');
const checkoutUsesHardcodedPlanId = checkoutPage.includes('createCheckoutSession("subscription_plan", 7)');
const missingMetadataExports = [
  ["app/about/page.tsx", aboutPage],
  ["app/ai-predictions/page.tsx", aiPredictionsRoute],
  ["app/pro-reports/page.tsx", proReportsPage],
  ["app/stats/page.tsx", statsPage],
  ["app/login/page.tsx", loginPage],
  ["app/signup/page.tsx", signupPage],
].filter(([, source]) => !source.includes("export const metadata"));
const layoutUsesBareTitle = rootLayout.includes('title: "World Cup Match Intelligence"');
const oauthButtonsAlwaysVisible = compactAuthCard.includes('<SocialButton provider="Google"') || compactAuthCard.includes('<SocialButton provider="Apple"');
const missingAuthAwareHeaders = [
  ["components/secondary/SecondaryLayout.tsx", secondaryLayout],
  ["components/SiteHeader.tsx", siteHeader],
  ["components/live-center/LiveCenterHeader.tsx", liveCenterHeader],
  ["components/Header.tsx", homeHeader],
].filter(([, source]) => !source.includes("HeaderAuthActions"));

if (
  missingFiles.length ||
  missingExports.length ||
  hasGlobalLoopbackDefault ||
  hasFakeHighConfidenceDefault ||
  mobileButtonsMissingActions ||
  aiPredictionMissingMatchParam ||
  aiPredictionDropsCurrentNext ||
  aiPredictionHasStaleFranceDefault ||
  mobilePredictionMissingAgentPanel ||
  authModeSwitchDropsNext ||
  checkoutUsesHardcodedPlanId ||
  missingMetadataExports.length ||
  layoutUsesBareTitle ||
  oauthButtonsAlwaysVisible ||
  missingAuthAwareHeaders.length
) {
  console.error("Agent route link verification failed.");
  if (missingFiles.length) {
    console.error(`Missing route files: ${missingFiles.join(", ")}`);
  }
  if (missingExports.length) {
    console.error(`Missing API client exports: ${missingExports.join(", ")}`);
  }
  if (hasGlobalLoopbackDefault) {
    console.error("API client still defaults every browser to loopback.");
  }
  if (hasFakeHighConfidenceDefault) {
    console.error("Mock data still exposes fake High Confidence Picks value.");
  }
  if (mobileButtonsMissingActions) {
    console.error("Mobile match/report buttons still lack explicit actions.");
  }
  if (aiPredictionMissingMatchParam) {
    console.error("AI predictions page does not derive the agent query from the match URL parameter.");
  }
  if (aiPredictionDropsCurrentNext) {
    console.error("AI predictions login redirect drops the current URL query string.");
  }
  if (aiPredictionHasStaleFranceDefault) {
    console.error("AI predictions page still hardcodes Argentina vs France as the entry query.");
  }
  if (mobilePredictionMissingAgentPanel) {
    console.error("Mobile AI predictions page still lacks a sourced preview generation entry.");
  }
  if (authModeSwitchDropsNext) {
    console.error("Login/signup mode switch still drops the next parameter.");
  }
  if (checkoutUsesHardcodedPlanId) {
    console.error("Checkout page still depends on hardcoded subscription plan id 7.");
  }
  if (missingMetadataExports.length) {
    console.error(`Missing route metadata exports: ${missingMetadataExports.map(([file]) => file).join(", ")}`);
  }
  if (layoutUsesBareTitle) {
    console.error("Root layout still uses a bare shared title instead of title template/default metadata.");
  }
  if (oauthButtonsAlwaysVisible) {
    console.error("OAuth buttons are still always visible even when providers may be unconfigured.");
  }
  if (missingAuthAwareHeaders.length) {
    console.error(`Headers still do not react to stored auth state: ${missingAuthAwareHeaders.map(([file]) => file).join(", ")}`);
  }
  process.exit(1);
}

console.log("Agent route link verification passed.");
