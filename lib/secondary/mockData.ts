export const secondaryAssets = {
  logo: "/assets/secondary-pages/logos/world-cup-match-intelligence-logo.svg",
  hero: "/assets/secondary-pages/backgrounds/hero-stadium-main.png",
  darkCard: "/assets/secondary-pages/backgrounds/dark-stadium-card.png",
  reports: {
    argentinaMexico: "/assets/secondary-pages/reports/argentina-vs-mexico-tactical-report.png",
    brazilPath: "/assets/secondary-pages/reports/brazil-path-to-glory-report.png",
    franceAttack: "/assets/secondary-pages/reports/france-attack-report.png",
    englandSetPiece: "/assets/secondary-pages/reports/england-set-piece-edge-report.png",
  },
  flags: {
    argentina: "/assets/secondary-pages/flags/flag-argentina.png",
    algeria: "/assets/secondary-pages/flags/flag-algeria.svg",
    mexico: "/assets/secondary-pages/flags/flag-mexico.png",
    france: "/assets/secondary-pages/flags/flag-france.png",
    australia: "/assets/secondary-pages/flags/flag-australia.png",
    spain: "/assets/secondary-pages/flags/flag-spain.png",
    germany: "/assets/secondary-pages/flags/flag-germany.png",
    brazil: "/assets/secondary-pages/flags/flag-brazil.png",
    serbia: "/assets/secondary-pages/flags/flag-serbia.png",
    portugal: "/assets/secondary-pages/flags/flag-portugal.png",
    ghana: "/assets/secondary-pages/flags/flag-ghana.png",
    england: "/assets/secondary-pages/flags/flag-england.png",
    croatia: "/assets/secondary-pages/flags/flag-croatia.png",
    netherlands: "/assets/secondary-pages/flags/flag-netherlands.png",
    sweden: "/assets/secondary-pages/flags/flag-sweden.png",
  },
  social: {
    x: "/assets/secondary-pages/icons/social/x.svg",
    instagram: "/assets/secondary-pages/icons/social/instagram.svg",
    youtube: "/assets/secondary-pages/icons/social/youtube.svg",
    linkedin: "/assets/secondary-pages/icons/social/linkedin.svg",
  },
};

export const secondaryNav = [
  { label: "Matches", href: "/matches" },
  { label: "Live", href: "/live" },
  { label: "AI Predictions", href: "/ai-predictions" },
  { label: "Pro Reports", href: "/pro-reports" },
  { label: "Stats", href: "/stats" },
  { label: "About", href: "/about" },
];

export const aiPredictionRows = [
  { match: "Argentina vs Algeria", time: "Group J • Opening Match", flags: ["argentina", "algeria"], watch: "--", lean: "Source check", strength: "Pending", prob: [0, 0, 0], confidence: 0, risk: "Pending", riskPct: "--", goals: "--", locked: true },
  { match: "France vs Australia", time: "Group D • 11:00 AM", flags: ["france", "australia"], watch: "--", lean: "Source check", strength: "Pending", prob: [0, 0, 0], confidence: 0, risk: "Pending", riskPct: "--", goals: "--", locked: true },
  { match: "Spain vs Germany", time: "Group E • 2:00 PM", flags: ["spain", "germany"], watch: "--", lean: "Source check", strength: "Pending", prob: [0, 0, 0], confidence: 0, risk: "Pending", riskPct: "--", goals: "--", locked: true },
  { match: "Brazil vs Serbia", time: "Group G • 5:00 PM", flags: ["brazil", "serbia"], watch: "--", lean: "Source check", strength: "Pending", prob: [0, 0, 0], confidence: 0, risk: "Pending", riskPct: "--", goals: "--", locked: true },
  { match: "Portugal vs Ghana", time: "Group H • 8:00 PM", flags: ["portugal", "ghana"], watch: "--", lean: "Source check", strength: "Pending", prob: [0, 0, 0], confidence: 0, risk: "Pending", riskPct: "--", goals: "--", locked: true },
];

export const proReports = [
  { title: "Argentina vs Algeria Tactical Match Report", type: "MATCH REPORT", badge: "TRENDING", insights: 26, pages: 18, image: secondaryAssets.reports.argentinaMexico, flags: ["argentina", "algeria"] },
  { title: "Brazil's Path to Glory Tournament Outlook", type: "TOURNAMENT REPORT", badge: "POPULAR", insights: 32, pages: 24, image: secondaryAssets.reports.brazilPath, flags: ["brazil"] },
  { title: "France Attack Report Patterns & Progressions", type: "TEAM REPORT", badge: "NEW", insights: 28, pages: 20, image: secondaryAssets.reports.franceAttack, flags: ["france"] },
  { title: "England Set Piece Edge Analysis & Trends", type: "SET PIECE REPORT", badge: "POPULAR", insights: 21, pages: 16, image: secondaryAssets.reports.englandSetPiece, flags: ["england"] },
  { title: "Spain Midfield Control Tactical Deep Dive", type: "TEAM REPORT", badge: "NEW", insights: 27, pages: 19, image: secondaryAssets.reports.franceAttack, flags: ["spain"] },
  { title: "Portugal Offensive Model Report", type: "MODEL EDGE", badge: "TRENDING", insights: 31, pages: 22, image: secondaryAssets.reports.brazilPath, flags: ["portugal"] },
  { title: "Germany Defensive Structure Analysis", type: "TEAM REPORT", badge: "NEW", insights: 25, pages: 18, image: secondaryAssets.reports.englandSetPiece, flags: ["germany"] },
  { title: "Netherlands Pressing Strategy Report", type: "TACTICAL REPORT", badge: "POPULAR", insights: 23, pages: 17, image: secondaryAssets.reports.franceAttack, flags: ["netherlands"] },
];

export const statsData = {
  possession: [
    ["Argentina", "argentina", 0],
    ["France", "france", 0],
    ["Spain", "spain", 0],
    ["Brazil", "brazil", 0],
    ["Portugal", "portugal", 0],
  ],
  scorers: [
    ["Source check pending", "TBD", "france", 0, 0, 0],
    ["Source check pending", "TBD", "argentina", 0, 0, 0],
    ["Source check pending", "TBD", "spain", 0, 0, 0],
    ["Source check pending", "TBD", "brazil", 0, 0, 0],
    ["Source check pending", "TBD", "portugal", 0, 0, 0],
  ],
  distribution: [
    ["0-15", 0],
    ["16-30", 0],
    ["31-45+", 0],
    ["46-60", 0],
    ["61-75", 0],
    ["76-90+", 0],
  ],
  setPieces: [
    ["Argentina", "argentina", 0, 0, "Pending"],
    ["France", "france", 0, 0, "Pending"],
    ["Spain", "spain", 0, 0, "Pending"],
    ["Brazil", "brazil", 0, 0, "Pending"],
    ["Portugal", "portugal", 0, 0, "Pending"],
  ],
};
