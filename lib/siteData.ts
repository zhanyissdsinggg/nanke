import type { FooterColumn, NavigationItem } from "./mockData";
import { liveMatches, predictionRows, proReports, todayMatches } from "./mockData";

export const routeNavigationItems: NavigationItem[] = [
  { label: "Matches", href: "/matches" },
  { label: "Live", href: "/live" },
  { label: "AI Predictions", href: "/ai-predictions" },
  { label: "Pro Reports", href: "/pro-reports" },
  { label: "Stats", href: "/stats" },
  { label: "About", href: "/about" },
];

export const routeFooterColumns: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Today's Matches", href: "/matches" },
      { label: "Live Matches", href: "/live" },
      { label: "AI Predictions", href: "/ai-predictions" },
      { label: "Pro Reports", href: "/pro-reports" },
      { label: "Stats", href: "/stats" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "How It Works", href: "/ai-predictions" },
      { label: "Careers", href: "/careers" },
      { label: "News", href: "/press" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Contact Us", href: "/contact" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Disclaimer", href: "/standards" },
      { label: "Cookie Policy", href: "/privacy" },
      { label: "Responsible Use", href: "/standards" },
    ],
  },
];

export const socialAssetIcons = [
  { label: "X", src: "/assets/icons/social/x.svg" },
  { label: "Instagram", src: "/assets/icons/social/instagram.svg" },
  { label: "LinkedIn", src: "/assets/icons/social/linkedin.svg" },
  { label: "YouTube", src: "/assets/icons/social/youtube.svg" },
  { label: "Discord", src: "/assets/icons/social/discord.svg" },
];

export const proReportPageCovers: Record<string, string> = {
  "Argentina vs Algeria": "/assets/reports/argentina-vs-mexico-tactical-report.png",
  "Argentina vs Mexico": "/assets/reports/argentina-vs-mexico-tactical-report.png",
  "Brazil's Path to Glory": "/assets/reports/brazil-path-to-glory-report.png",
  "France Attack Report": "/assets/reports/france-attack-report.png",
  "England Set Piece Edge": "/assets/reports/england-set-piece-edge-report.png",
};

export const liveStageTabs = ["All Live", "Group Stage", "Knockout Stage"];

export const matchDateTabs = [
  { label: "Today", sublabel: "Nov 21", active: true },
  { label: "Tomorrow", sublabel: "Nov 22" },
  { label: "Nov 23" },
  { label: "Nov 24" },
  { label: "Nov 25" },
  { label: "Knockout Stage" },
];

export const predictionFilterChips = ["All Matches", "Group Stage"];

export const statOverviewCards = [
  { label: "Total Goals", value: "Pending", note: "Awaiting verified source feed", accent: "green" },
  { label: "Avg Goals per Match", value: "--", note: "Shown after source sync", accent: "green" },
  { label: "Matches Played", value: "Pending", note: "Fixture feed required", accent: "white" },
  { label: "Yellow Cards", value: "--", note: "Discipline feed pending", accent: "green" },
  { label: "Red Cards", value: "--", note: "Discipline feed pending", accent: "green" },
];

export const possessionLeaders = [
  { rank: 1, team: "Argentina", code: "ARG", value: 0 },
  { rank: 2, team: "France", code: "FRA", value: 0 },
  { rank: 3, team: "Spain", code: "ESP", value: 0 },
  { rank: 4, team: "Brazil", code: "BRA", value: 0 },
  { rank: 5, team: "Portugal", code: "POR", value: 0 },
];

export const topScorers = [
  { rank: 1, player: "Source check pending", team: "TBD", goals: 0 },
  { rank: 2, player: "Source check pending", team: "TBD", goals: 0 },
  { rank: 3, player: "Source check pending", team: "TBD", goals: 0 },
  { rank: 4, player: "Source check pending", team: "TBD", goals: 0 },
  { rank: 5, player: "Source check pending", team: "TBD", goals: 0 },
];

export const aboutFeatures = [
  {
    title: "GPT Source Review",
    body: "Match reads are generated only after current sources are checked.",
  },
  {
    title: "Transparent Limits",
    body: "Unavailable or unverified signals stay pending instead of being estimated.",
  },
  {
    title: "Current Data",
    body: "Live and stats views depend on backend source feeds.",
  },
  {
    title: "Secure & Private",
    body: "Your data is protected with enterprise-grade security.",
  },
];

export const aboutMissionMetrics = [
  { label: "Sources", value: "Checked" },
  { label: "Predictions", value: "On request" },
  { label: "Reports", value: "Locked" },
  { label: "Limits", value: "Visible" },
];

export const trustedBrandPlaceholders = [
  "/assets/trusted-strip/opta-placeholder.svg",
  "/assets/trusted-strip/statsbomb-placeholder.svg",
  "/assets/trusted-strip/fifa-data-placeholder.svg",
  "/assets/trusted-strip/wyscout-placeholder.svg",
  "/assets/trusted-strip/second-spectrum-placeholder.svg",
];

export const trustedSecurityBadge = "/assets/trusted-strip/security-badge-256-bit.svg";

export { liveMatches, predictionRows, proReports, todayMatches };

export type SiteDataSnapshot = {
  routeNavigationItems: NavigationItem[];
  routeFooterColumns: FooterColumn[];
  socialAssetIcons: typeof socialAssetIcons;
  proReportPageCovers: typeof proReportPageCovers;
  liveStageTabs: typeof liveStageTabs;
  matchDateTabs: typeof matchDateTabs;
  predictionFilterChips: typeof predictionFilterChips;
  statOverviewCards: typeof statOverviewCards;
  possessionLeaders: typeof possessionLeaders;
  topScorers: typeof topScorers;
  aboutFeatures: typeof aboutFeatures;
  aboutMissionMetrics: typeof aboutMissionMetrics;
  trustedBrandPlaceholders: typeof trustedBrandPlaceholders;
  trustedSecurityBadge: string;
  liveMatches: typeof liveMatches;
  predictionRows: typeof predictionRows;
  proReports: typeof proReports;
  todayMatches: typeof todayMatches;
};

export type SiteDataProvider = () => SiteDataSnapshot | Promise<SiteDataSnapshot>;

export const staticSiteDataSnapshot: SiteDataSnapshot = {
  routeNavigationItems,
  routeFooterColumns,
  socialAssetIcons,
  proReportPageCovers,
  liveStageTabs,
  matchDateTabs,
  predictionFilterChips,
  statOverviewCards,
  possessionLeaders,
  topScorers,
  aboutFeatures,
  aboutMissionMetrics,
  trustedBrandPlaceholders,
  trustedSecurityBadge,
  liveMatches,
  predictionRows,
  proReports,
  todayMatches,
};

let siteDataProvider: SiteDataProvider = () => staticSiteDataSnapshot;

export function setSiteDataProvider(provider: SiteDataProvider) {
  siteDataProvider = provider;
}

export async function loadSiteDataSnapshot() {
  return await siteDataProvider();
}
