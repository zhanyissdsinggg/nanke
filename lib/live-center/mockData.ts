export type LiveCenterTeam = {
  code: string;
  name: string;
  flag: string;
  color: "green" | "red";
};

export type LiveCenterStat = {
  label: string;
  homeValue: string;
  awayValue: string;
  visual: "donut" | "shots" | "target" | "accuracy" | "corner" | "foul";
};

export type TimelineEvent = {
  minute: string;
  title: string;
  detail: string;
  type: "kickoff" | "yellow" | "attack" | "shot" | "corner" | "injury";
  team?: "home" | "away";
};

export type RelatedLiveMatch = {
  minute: string;
  group: string;
  venue: string;
  home: LiveCenterTeam;
  away: LiveCenterTeam;
  homeScore: number;
  awayScore: number;
  possession: string;
  shots: string;
  onTarget: string;
  momentum: Array<"green" | "red" | "neutral">;
};

export const liveCenterMatch = {
  minute: "Source check",
  period: "Pending",
  group: "Group F",
  venue: "Stadium 974",
  weather: "Source status",
  temperature: "--",
  home: {
    code: "BRA",
    name: "Brazil",
    flag: "/assets/live-center/flags/flag-brazil.png",
    color: "green",
  } satisfies LiveCenterTeam,
  away: {
    code: "SWE",
    name: "Sweden",
    flag: "/assets/live-center/flags/flag-sweden.png",
    color: "red",
  } satisfies LiveCenterTeam,
  homeScore: 0,
  awayScore: 0,
  momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"] as Array<"green" | "red" | "neutral">,
  stats: [
    { label: "Possession", homeValue: "--", awayValue: "--", visual: "donut" },
    { label: "Shots", homeValue: "--", awayValue: "--", visual: "shots" },
    { label: "On Target", homeValue: "--", awayValue: "--", visual: "target" },
    { label: "Pass Accuracy", homeValue: "--", awayValue: "--", visual: "accuracy" },
    { label: "Corners", homeValue: "--", awayValue: "--", visual: "corner" },
    { label: "Fouls", homeValue: "--", awayValue: "--", visual: "foul" },
  ] satisfies LiveCenterStat[],
};

export const liveCenterTimeline: TimelineEvent[] = [
  { minute: "--", title: "Live source check pending", detail: "Verified live events will appear after a current source feed is connected.", type: "kickoff" },
];

export const liveCenterAI = {
  probabilities: {
    home: 0,
    draw: 0,
    away: 0,
  },
  cards: [
    { title: "AI Lean", value: "Source check", detail: "Pending", note: "Requires GPT sourced prediction", tone: "green" },
    { title: "Goal Potential", value: "--", detail: "BRA        SWE", note: "Locked until sourced", tone: "white" },
    { title: "Upset Risk", value: "Pending", detail: "--", note: "Requires sourced evidence", tone: "green" },
    { title: "Prediction Shift", value: "--", detail: "Pending", note: "No sourced live prediction", tone: "green" },
  ],
};

export const relatedLiveMatches: RelatedLiveMatch[] = [
  {
    minute: "Source check",
    group: "Group C",
    venue: "Lusail Stadium",
    home: { code: "ARG", name: "Argentina", flag: "/assets/live-center/flags/flag-argentina.png", color: "green" },
    away: { code: "MEX", name: "Mexico", flag: "/assets/live-center/flags/flag-mexico.png", color: "red" },
    homeScore: 0,
    awayScore: 0,
    possession: "--",
    shots: "--",
    onTarget: "--",
    momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"],
  },
  {
    minute: "Source check",
    group: "Group D",
    venue: "Al Janoub Stadium",
    home: { code: "FRA", name: "France", flag: "/assets/live-center/flags/flag-france.png", color: "green" },
    away: { code: "AUS", name: "Australia", flag: "/assets/live-center/flags/flag-australia.png", color: "red" },
    homeScore: 0,
    awayScore: 0,
    possession: "--",
    shots: "--",
    onTarget: "--",
    momentum: ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"],
  },
];
