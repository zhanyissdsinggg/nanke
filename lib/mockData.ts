import { buildTeamBadge, type TeamBadgeData } from "./teamRegistry";

export type TeamBadge = {
  code: string;
  name: string;
  flag: string;
  flagUrl: string;
  fallbackFlagUrl?: string;
  fifaRank: string;
} & TeamBadgeData;

export type HeroStat = {
  value: string;
  label: string;
  accent: "green" | "teal" | "gold";
};

export type FeaturedMatch = {
  venue: string;
  time: string;
  confidence: number;
  aiLean: string;
  watchScore: number;
  goalPotential: string;
  upsetRisk: string;
  upsetChance: string;
  reportStatus: string;
  home: TeamBadge;
  away: TeamBadge;
};

export type TodayMatch = {
  time: string;
  group: string;
  venue: string;
  confidence: number;
  watchScore: number;
  featured?: boolean;
  home: TeamBadge;
  away: TeamBadge;
};

export type LiveMatch = {
  minute: string;
  group: string;
  venue: string;
  home: TeamBadge;
  away: TeamBadge;
  homeScore: number;
  awayScore: number;
  possession: [number, number];
  shots: [number, number];
  onTarget: [number, number];
  momentum: Array<"green" | "red" | "neutral">;
};

export type PredictionRow = {
  matchLabel: string;
  time: string;
  group: string;
  watchScore: number;
  aiLean: string;
  probabilities: {
    home: number;
    draw: number;
    away: number;
  };
  confidence: number;
  upsetRisk: "Low" | "Medium" | "Pending";
  goalPotential: string;
  locked?: boolean;
};

export type ProReport = {
  badge: string;
  title: string;
  subtitle: string;
  insights: number;
  pages: number;
  accent: "amber" | "green" | "violet" | "red";
  cover: string;
  coverPosition?: string;
  coverSize?: string;
};

export type FooterColumn = {
  title: string;
  links: FooterLinkItem[];
};

export type NavigationItem = {
  label: string;
  href: string;
};

export type FooterLinkItem = {
  label: string;
  href?: string;
  modalKey?: string;
};

export const navigationItems: NavigationItem[] = [
  { label: "Matches", href: "/matches" },
  { label: "Live", href: "/live" },
  { label: "AI Predictions", href: "/ai-predictions" },
  { label: "Pro Reports", href: "/pro-reports" },
  { label: "Stats", href: "/stats" },
  { label: "About", href: "/about" },
];

export const heroStats: HeroStat[] = [
  { value: "5", label: "Matches Today", accent: "green" },
  { value: "Pending", label: "Live Source Status", accent: "teal" },
  { value: "Pending", label: "High Confidence Picks", accent: "green" },
  { value: "Pending", label: "Reports Available", accent: "gold" },
];

export const featuredMatch: FeaturedMatch = {
  venue: "Lusail Stadium, Qatar",
  time: "3:00 PM ET",
  confidence: 0,
  aiLean: "Pending source check",
  watchScore: 0,
  goalPotential: "Pending",
  upsetRisk: "Pending",
  upsetChance: "--",
  reportStatus: "Locked report",
  home: buildTeamBadge("ARG", "FIFA #1"),
  away: buildTeamBadge("ALG", "FIFA #36"),
};

const teams = {
  ARG: buildTeamBadge("ARG", "FIFA #1"),
  ALG: buildTeamBadge("ALG", "FIFA #36"),
  MEX: buildTeamBadge("MEX", "FIFA #15"),
  FRA: buildTeamBadge("FRA", "FIFA #2"),
  AUS: buildTeamBadge("AUS", "FIFA #24"),
  ESP: buildTeamBadge("ESP", "FIFA #8"),
  GER: buildTeamBadge("GER", "FIFA #16"),
  BRA: buildTeamBadge("BRA", "FIFA #5"),
  SWE: buildTeamBadge("SWE", "FIFA #28"),
  POR: buildTeamBadge("POR", "FIFA #7"),
  GHA: buildTeamBadge("GHA", "FIFA #61"),
};

export const todayMatches: TodayMatch[] = [
  {
    time: "3:00 PM ET",
    group: "Group J",
    venue: "Lusail Stadium",
    confidence: 0,
    watchScore: 0,
    featured: true,
    home: teams.ARG,
    away: teams.ALG,
  },
  {
    time: "6:00 PM ET",
    group: "Group D",
    venue: "Al Janoub Stadium",
    confidence: 0,
    watchScore: 0,
    home: teams.FRA,
    away: teams.AUS,
  },
  {
    time: "9:00 PM ET",
    group: "Group E",
    venue: "Khalifa International Stadium",
    confidence: 0,
    watchScore: 0,
    home: teams.ESP,
    away: teams.GER,
  },
  {
    time: "12:00 AM ET",
    group: "Group F",
    venue: "Stadium 974",
    confidence: 0,
    watchScore: 0,
    home: teams.BRA,
    away: teams.SWE,
  },
  {
    time: "3:00 AM ET",
    group: "Group G",
    venue: "Education City Stadium",
    confidence: 0,
    watchScore: 0,
    home: teams.POR,
    away: teams.GHA,
  },
];

export const liveMatches: LiveMatch[] = [
  {
    minute: "Source check",
    group: "Group C",
    venue: "Lusail Stadium",
    home: teams.ARG,
    away: teams.MEX,
    homeScore: 0,
    awayScore: 0,
    possession: [0, 0],
    shots: [0, 0],
    onTarget: [0, 0],
    momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"],
  },
  {
    minute: "Source check",
    group: "Group D",
    venue: "Al Janoub Stadium",
    home: teams.FRA,
    away: teams.AUS,
    homeScore: 0,
    awayScore: 0,
    possession: [0, 0],
    shots: [0, 0],
    onTarget: [0, 0],
    momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"],
  },
  {
    minute: "Source check",
    group: "Group F",
    venue: "Stadium 974",
    home: teams.BRA,
    away: teams.SWE,
    homeScore: 0,
    awayScore: 0,
    possession: [0, 0],
    shots: [0, 0],
    onTarget: [0, 0],
    momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"],
  },
];

export const predictionRows: PredictionRow[] = [
  {
    matchLabel: "ARG vs ALG",
    time: "3:00 PM ET",
    group: "Group J",
    watchScore: 0,
    aiLean: "Source check",
    probabilities: { home: 0, draw: 0, away: 0 },
    confidence: 0,
    upsetRisk: "Pending",
    goalPotential: "Pending",
    locked: true,
  },
  {
    matchLabel: "FRA vs AUS",
    time: "6:00 PM ET",
    group: "Group D",
    watchScore: 0,
    aiLean: "Source check",
    probabilities: { home: 0, draw: 0, away: 0 },
    confidence: 0,
    upsetRisk: "Pending",
    goalPotential: "Pending",
    locked: true,
  },
  {
    matchLabel: "ESP vs GER",
    time: "9:00 PM ET",
    group: "Group E",
    watchScore: 0,
    aiLean: "Source check",
    probabilities: { home: 0, draw: 0, away: 0 },
    confidence: 0,
    upsetRisk: "Pending",
    goalPotential: "Pending",
    locked: true,
  },
  {
    matchLabel: "BRA vs SWE",
    time: "12:00 AM ET",
    group: "Group F",
    watchScore: 0,
    aiLean: "Source check",
    probabilities: { home: 0, draw: 0, away: 0 },
    confidence: 0,
    upsetRisk: "Pending",
    goalPotential: "Pending",
    locked: true,
  },
  {
    matchLabel: "POR vs GHA",
    time: "3:00 AM ET",
    group: "Group G",
    watchScore: 0,
    aiLean: "Source check",
    probabilities: { home: 0, draw: 0, away: 0 },
    confidence: 0,
    upsetRisk: "Pending",
    goalPotential: "Pending",
    locked: true,
  },
];

export const proReports: ProReport[] = [
  {
    badge: "Trending",
    title: "Argentina vs Algeria",
    subtitle: "Tactical Match Report",
    insights: 26,
    pages: 18,
    accent: "amber",
    cover: "/assets/reports/argentina-vs-mexico-tactical-report.png",
    coverPosition: "center",
    coverSize: "cover",
  },
  {
    badge: "New",
    title: "Brazil's Path to Glory",
    subtitle: "Tournament Analysis",
    insights: 32,
    pages: 24,
    accent: "green",
    cover: "/assets/reports/brazil-path-to-glory-report.png",
    coverPosition: "center",
    coverSize: "cover",
  },
  {
    badge: "Popular",
    title: "France Attack Report",
    subtitle: "Offensive Breakdown",
    insights: 19,
    pages: 15,
    accent: "violet",
    cover: "/assets/reports/france-attack-report.png",
    coverPosition: "center",
    coverSize: "cover",
  },
  {
    badge: "New",
    title: "England Set Piece Edge",
    subtitle: "Set Piece & Dead Ball Analysis",
    insights: 14,
    pages: 11,
    accent: "red",
    cover: "/assets/reports/england-set-piece-edge-report.png",
    coverPosition: "center",
    coverSize: "cover",
  },
];

export const trustedBrands = ["Opta", "StatsBomb", "FIFA", "Wyscout"];

export const footerColumns: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Today's Matches", href: "#todays-matches" },
      { label: "Live Matches", href: "#live-matches" },
      { label: "AI Predictions", href: "#prediction-board" },
      { label: "Pro Reports", href: "#pro-reports" },
      { label: "Stats", href: "#trusted-data" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about", modalKey: "about" },
      { label: "How It Works", href: "/standards", modalKey: "methodology" },
      { label: "Careers", href: "/careers", modalKey: "careers" },
      { label: "News", href: "/press", modalKey: "news" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/help", modalKey: "help" },
      { label: "Contact Us", href: "/contact", modalKey: "contact" },
      { label: "Terms of Service", href: "/terms", modalKey: "terms" },
      { label: "Privacy Policy", href: "/privacy", modalKey: "privacy" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Disclaimer", href: "/terms", modalKey: "disclaimer" },
      { label: "Cookie Policy", href: "/privacy", modalKey: "cookies" },
      { label: "Responsible Use", href: "/terms", modalKey: "responsible" },
    ],
  },
];
