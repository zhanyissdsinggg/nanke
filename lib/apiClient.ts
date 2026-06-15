"use client";

import type { FeaturedMatch, HeroStat, LiveMatch, NavigationItem, PredictionRow, ProReport, TodayMatch } from "./mockData";
import type { aiPredictionRows, proReports as secondaryProReports, statsData as secondaryStatsData } from "./secondary/mockData";

export const authTokenStorageKey = "wcmi-auth-token";

function resolveApiBaseUrl() {
  const configuredBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/$/, "");
  }

  if (typeof window !== "undefined") {
    const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    return isLocalHost ? "http://127.0.0.1:8000" : window.location.origin;
  }

  return "";
}

export type SiteSnapshotResponse = {
  navigationItems: NavigationItem[];
  heroStats: HeroStat[];
  featuredMatch: FeaturedMatch;
  todayMatches: TodayMatch[];
  liveMatches: LiveMatch[];
  predictionRows: PredictionRow[];
  proReports: ProReport[];
  trustedBrands: string[];
};

export type AiPredictionsResponse = {
  rows: typeof aiPredictionRows;
};

export type StatsResponse = {
  overviewCards: Array<{ label: string; value: string; note: string; accent: string }>;
  statsData: typeof secondaryStatsData;
  possessionLeaders: Array<{ rank: number; team: string; code: string; value: number }>;
  topScorers: Array<{ rank: number; player: string; team: string; goals: number }>;
};

export type LiveCenterResponse = {
  match: unknown;
  timeline: unknown[];
  ai: unknown;
  relatedLiveMatches: unknown[];
};

export type MatchReportResponse = {
  slug: string;
  title: string;
  status: "preview" | "full";
  summary: string;
  sections: Array<{ heading: string; body: string }>;
  sources: string[];
};

export type AboutFeatureDetailResponse = {
  slug: string;
  title: string;
  summary: string;
  bullets: string[];
};

export type PredictionBoardResponse = {
  rows: typeof aiPredictionRows;
  modelNotes: Array<{ slug: string; title: string; body: string; detail: string }>;
};

export type ProReportListResponse = {
  filters: { category: string; sort: string };
  reports: Array<Record<string, unknown>>;
};

export type StatsRankingResponse = {
  kind: string;
  rows: Array<Record<string, unknown>>;
};

export type StatsExportResponse = {
  format: "json";
  data: Record<string, unknown>;
};

export type OAuthStartResponse = {
  provider: string;
  status: "configured" | "not_configured";
  next: string;
  message: string;
  authorization_url?: string | null;
};

export type CheckoutSessionResponse = {
  provider: string;
  order: {
    id: number;
    user_id: number;
    product_type: string;
    product_id: number;
    status: string;
    amount_cents: number;
  };
  checkout_url: string;
  success_url: string;
};

export type AgentActionResponse = {
  label: string;
  href?: string | null;
  action?: string | null;
  message?: string | null;
  fixture_id?: string | null;
};

export type AgentCardResponse = {
  title: string;
  body?: string | null;
  items: Array<{ label: string; value: string }>;
  actions: AgentActionResponse[];
};

export type AgentChatResponse = {
  answer_markdown: string;
  answer_type: string;
  sources: string[];
  title?: string | null;
  summary?: string | null;
  free_messages_remaining?: number | null;
  report_id?: number | null;
  locked: boolean;
  access_tier: string;
  cards: AgentCardResponse[];
  actions: AgentActionResponse[];
};

export type AgentReportResponse = {
  id: number;
  user_id: number;
  conversation_id: string;
  user_query: string;
  title: string;
  summary: string;
  content_markdown: string;
  sources: string[];
};

export type AgentReportListResponse = {
  reports: AgentReportResponse[];
};

export type SourcedSearchPredictionResponse = {
  available: boolean;
  match: {
    home_team: string;
    away_team: string;
    competition?: string | null;
    kickoff_time?: string | null;
  } | null;
  confirmed_facts: string[];
  analysis: string;
  recommendation?: string | null;
  confidence?: string | null;
  risk?: string | null;
  data_limitations: string[];
  sources: Array<{ title: string; url?: string | null; tier: number; checked_at?: string | null }>;
  unavailable_reason?: string | null;
};

export type PublicUser = {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
};

type AuthTokenResponse = {
  access_token: string;
  token_type: string;
  user: PublicUser;
};

type RequestOptions = RequestInit & {
  auth?: boolean;
};

function absoluteApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${resolveApiBaseUrl()}${normalizedPath}`;
}

export function getStoredAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(authTokenStorageKey) ?? window.sessionStorage.getItem(authTokenStorageKey);
}

export function storeAuthToken(token: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(authTokenStorageKey, token);
  window.localStorage.setItem("wcmi-authenticated", "true");
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth) {
    const token = getStoredAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(absoluteApiUrl(path), {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function fetchSiteSnapshot() {
  return apiRequest<SiteSnapshotResponse>("/api/site/snapshot");
}

export function fetchAiPredictions() {
  return apiRequest<AiPredictionsResponse>("/api/site/ai-predictions");
}

export function fetchMatchReport(slug: string) {
  return apiRequest<MatchReportResponse>(`/api/site/match-reports/${encodeURIComponent(slug)}`);
}

export function fetchAboutFeatureDetail(slug: string) {
  return apiRequest<AboutFeatureDetailResponse>(`/api/site/about/features/${encodeURIComponent(slug)}`);
}

export function fetchPredictionBoard() {
  return apiRequest<PredictionBoardResponse>("/api/site/prediction-board");
}

export function fetchProReports(category = "all", sort = "relevant") {
  return apiRequest<ProReportListResponse>(`/api/site/pro-reports?category=${encodeURIComponent(category)}&sort=${encodeURIComponent(sort)}`);
}

export function fetchStats() {
  return apiRequest<StatsResponse>("/api/site/stats");
}

export function fetchStatsRanking(kind: string) {
  return apiRequest<StatsRankingResponse>(`/api/site/stats/rankings/${encodeURIComponent(kind)}`);
}

export function fetchStatsExport() {
  return apiRequest<StatsExportResponse>("/api/site/stats/export");
}

export function fetchLiveCenter(slug: string) {
  return apiRequest<LiveCenterResponse>(`/api/site/live-center/${encodeURIComponent(slug)}`);
}

export function fetchLiveHeatMap(slug: string) {
  return apiRequest<Record<string, unknown>>(`/api/site/live-center/${encodeURIComponent(slug)}/heat-map`);
}

export function fetchLiveTeamShape(slug: string) {
  return apiRequest<Record<string, unknown>>(`/api/site/live-center/${encodeURIComponent(slug)}/team-shape`);
}

export function fetchLiveAnalysis(slug: string) {
  return apiRequest<Record<string, unknown>>(`/api/site/live-center/${encodeURIComponent(slug)}/analysis`);
}

export function fetchLiveTimeline(slug: string) {
  return apiRequest<Record<string, unknown>>(`/api/site/live-center/${encodeURIComponent(slug)}/timeline`);
}

export async function loginWithPassword(email: string, password: string) {
  const response = await apiRequest<AuthTokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  storeAuthToken(response.access_token);
  return response;
}

export async function registerWithPassword(email: string, password: string) {
  await apiRequest<PublicUser>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return loginWithPassword(email, password);
}

export function requestPasswordReset(email: string) {
  return apiRequest<{ status: string; message: string }>("/api/auth/password-reset/request", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function startOAuth(provider: "google" | "apple", next = "/") {
  return apiRequest<OAuthStartResponse>(`/api/auth/oauth/${provider}/start`, {
    method: "POST",
    body: JSON.stringify({ next }),
  });
}

export function addWatchlistItem(matchId: string, matchLabel: string) {
  return apiRequest<{ id: number; match_id: string; match_label: string }>("/api/me/watchlist", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ match_id: matchId, match_label: matchLabel }),
  });
}

export function chatWithAgent(conversationId: string, message: string) {
  return apiRequest<AgentChatResponse>("/api/agent/chat", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ conversation_id: conversationId, message }),
  });
}

export function fetchSourcedSearchPrediction(query: string) {
  return apiRequest<SourcedSearchPredictionResponse>("/api/predictions/sourced-search", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

export function fetchAgentReports() {
  return apiRequest<AgentReportListResponse>("/api/agent/reports", {
    auth: true,
  });
}

export function fetchAgentReport(reportId: string | number) {
  return apiRequest<AgentReportResponse>(`/api/agent/reports/${encodeURIComponent(String(reportId))}`, {
    auth: true,
  });
}

export function subscribeNewsletter(email: string, source: string) {
  return apiRequest<{ id: number; email: string; source: string | null }>("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email, source }),
  });
}

export function createCheckoutSession(productType = "subscription_plan", productId?: number) {
  const payload: { product_type: string; product_id?: number } = { product_type: productType };
  if (typeof productId === "number") {
    payload.product_id = productId;
  }

  return apiRequest<CheckoutSessionResponse>("/api/checkout/session", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function mapSiteReportsToSecondaryReports(reports: ProReport[]): typeof secondaryProReports {
  return reports.map((report) => ({
    title: report.title.includes("Report") ? report.title : `${report.title} ${report.subtitle}`,
    type: report.subtitle.toUpperCase(),
    badge: report.badge.toUpperCase(),
    insights: report.insights,
    pages: report.pages,
    image: report.cover,
    flags: [],
  })) as typeof secondaryProReports;
}
