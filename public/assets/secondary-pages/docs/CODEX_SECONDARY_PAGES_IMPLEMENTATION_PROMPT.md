
# Codex Task — Build AI Predictions / Pro Reports / Stats / About Pages

你现在是高级前端工程师。不要重新设计，不要自由发挥。请严格按照我提供的 4 张参考图，实现 World Cup Match Intelligence 的 4 个二级页面。

参考图路径：

```txt
public/assets/secondary-pages/design-reference/ai-predictions-reference.png
public/assets/secondary-pages/design-reference/pro-reports-reference.png
public/assets/secondary-pages/design-reference/stats-reference.png
public/assets/secondary-pages/design-reference/about-reference.png
```

目标页面：

```txt
/ai-predictions
/pro-reports
/stats
/about
```

如果项目已有这些 route，请替换/完善 UI；如果没有，请新建。

---

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react
- mock data
- 组件化实现
- 不要使用整张参考图当页面背景
- 不要破坏现有首页、Live、Live Center、登录注册页
- desktop 优先，同时必须 mobile responsive

---

## 素材路径

请把素材包放到：

```txt
public/assets/secondary-pages/
```

可用素材：

```txt
/assets/secondary-pages/backgrounds/hero-stadium-main.png
/assets/secondary-pages/backgrounds/dark-stadium-card.png
/assets/secondary-pages/logos/world-cup-match-intelligence-logo.svg

/assets/secondary-pages/reports/argentina-vs-mexico-tactical-report.png
/assets/secondary-pages/reports/brazil-path-to-glory-report.png
/assets/secondary-pages/reports/france-attack-report.png
/assets/secondary-pages/reports/england-set-piece-edge-report.png

/assets/secondary-pages/flags/flag-argentina.png
/assets/secondary-pages/flags/flag-mexico.png
/assets/secondary-pages/flags/flag-france.png
/assets/secondary-pages/flags/flag-australia.png
/assets/secondary-pages/flags/flag-spain.png
/assets/secondary-pages/flags/flag-germany.png
/assets/secondary-pages/flags/flag-brazil.png
/assets/secondary-pages/flags/flag-serbia.png
/assets/secondary-pages/flags/flag-portugal.png
/assets/secondary-pages/flags/flag-ghana.png
/assets/secondary-pages/flags/flag-england.png
/assets/secondary-pages/flags/flag-croatia.png
/assets/secondary-pages/flags/flag-netherlands.png
/assets/secondary-pages/flags/flag-sweden.png
```

---

## 全局视觉规范

4 个页面要共享同一个系统：

- Header 深色，约 72px 高
- 主内容区白色/浅灰数据产品背景
- 卡片白底，轻边框，轻阴影
- Hero / featured 大卡可以使用深色球场背景
- Footer 深色
- 主绿色：#16C784
- 深蓝黑：#020B12 / #06111D
- 文字主色：#07111F
- 次级文字：#667085
- 边框：#E5EAF0
- 卡片圆角：10-12px
- 字体：Inter / Geist / Manrope
- 不要中文
- 不要博彩/赌场感
- 不要聊天 UI

Header 统一：
- Logo 左侧
- nav：Matches / Live / AI Predictions / Pro Reports / Stats / About
- 当前页面 nav active 绿色下划线
- 右侧：Upgrade to Pro / Sign In / Sign Up
- Sign Up 绿色按钮
- Upgrade to Pro 绿色描边按钮

Footer 统一：
- 深色 footer
- Logo
- Product links：Live Center / AI Predictions / Pro Reports / Stats
- Company：About Us / Careers / Blog / Contact
- Resources：Help Center / Privacy Policy / Terms of Service
- Newsletter input + Subscribe
- social icons
- © 2024 World Cup Match Intelligence. All rights reserved.

Trust Strip 统一：
四列：
1. Real-Time Data
2. AI-Powered Insights
3. Trusted & Secure
4. Pro-Level Analysis

---

# Page 1: AI Predictions

参考：
`ai-predictions-reference.png`

Route:
`/ai-predictions`

页面结构：
1. Header
2. Breadcrumb：Home > AI Predictions
3. Title Row
4. KPI cards
5. Featured Prediction dark hero card
6. Prediction Board + Model Notes two-column grid
7. How to read this page
8. Trust strip
9. Footer

Title：
`AI Predictions`
Badge：
`MODEL LIVE`
Subtitle：
`Model-driven match forecasts, edge signals, and real-time confidence updates`
Right button：
`Export Predictions`

KPI cards：
- Matches Today: 12 / Across 4 groups
- High Confidence Picks: 5 / ≥ 75% confidence
- Reports Available: 8 / Full AI reports
- Model Updated: 8m ago / Next update in 52m

Featured Prediction dark card：
- Badge: FEATURED PREDICTION
- Today, 8:00 PM Local
- Group C
- ARG vs MEX
- Lusail Stadium, Qatar
- AI Lean: Argentina / Strong
- Win Probability: Home 62%, Draw 24%, Away 14%
- Watch Score 8.6 / Very High
- Confidence 82% / High
- Goal Potential (xG) 2.8 / Moderate
- Upset Risk Low / 18%
- Buttons: View Match Report / Add to Watchlist

Prediction Board：
Rows:
1. Argentina vs Mexico — Watch Score 8.6 — Argentina Strong — 62/24/14 — Confidence 82% — Low 18% — 2.8 — report unlocked
2. France vs Australia — 7.4 — France Strong — 68/20/12 — 75% — Low 16% — 2.6
3. Spain vs Germany — 7.1 — Spain Moderate — 50/28/22 — 67% — Medium 26% — 2.4 — locked
4. Brazil vs Serbia — 8.2 — Brazil Strong — 71/18/11 — 78% — Low 15% — 2.9 — locked
5. Portugal vs Ghana — 6.5 — Portugal Moderate — 55/26/19 — 64% — Medium 23% — 2.3 — locked

Model Notes：
- Form Trend
- Lineup Sensitivity
- Market Divergence
- Weather Impact

How to read this page：
- Watch Score
- Win Probability
- Upset Risk

Mobile：
- Featured Prediction stays dark card
- Prediction Board becomes stacked prediction cards, not full desktop table
- Model Notes below board

---

# Page 2: Pro Reports

参考：
`pro-reports-reference.png`

Route:
`/pro-reports`

页面结构：
1. Header
2. Breadcrumb：Home > Pro Reports
3. Title row
4. Featured Report dark hero section
5. Tabs/filter bar
6. Report grid
7. What's included
8. Expert strip
9. Trust strip
10. Footer

Title：
`Pro Reports`
Subtitle：
`Premium match analysis, tactical breakdowns, and tournament intelligence from our expert team`
Right button：
`Browse All Reports`

Featured Report：
- dark stadium background
- Featured Report badge
- Argentina vs Mexico — Tactical Match Report
- ARG vs MEX flags
- In-depth tactical breakdown of Argentina's shape, Mexico's pressing structure, key duels, and the moments that defined the match.
- 26 insights
- 18 pages
- High Confidence 87% Model Confidence
- Right report preview card
- Buttons：Unlock Report / Preview Report

Browse by Category side panel：
- Tactical
- Model Edge
- Team Analysis
- Set Piece
- Tournament Outlook

Tabs：
- All Reports
- Match Reports
- Team Reports
- Tournament Reports
Sort：
- Most Relevant
Filter button

Report grid cards：
1. Argentina vs Mexico Tactical Match Report
2. Brazil's Path to Glory Tournament Outlook
3. France Attack Report Patterns & Progressions
4. England Set Piece Edge Analysis & Trends
5. Spain Midfield Control Tactical Deep Dive
6. Portugal Offensive Model Report
7. Germany Defensive Structure Analysis
8. Netherlands Pressing Strategy Report

Each report card:
- image/illustration top
- badge: Trending / Popular / New
- title
- report type pill
- insights
- pages
- Unlock with gold lock

What's included：
- Tactical Angles
- Probability Models
- Risk Factors
- Momentum Indicators

Expert strip：
`Trusted by professionals. Built by experts.`
- Diego R. Tactical Analyst
- Emma L. Data Scientist
- James T. Performance Analyst
- 25+ Experts Worldwide

Mobile：
- Featured Report one-column
- Category panel becomes horizontal chips or below featured
- Report grid becomes 1-column or 2-column cards

---

# Page 3: Stats

参考：
`stats-reference.png`

Route:
`/stats`

页面结构：
1. Header
2. Breadcrumb：Home > Stats
3. Title Row
4. KPI cards
5. Tabs
6. Analytics grid
7. Team Comparison Snapshot
8. Trust strip
9. Footer

Title：
`Stats`
Badge：
`TOURNAMENT DATA`
Subtitle：
`Team, player, and match metrics across the World Cup`
Right button：
`Export Data`

KPI cards：
- Total Goals 156 / 2.45 per match
- Avg Goals / Match 2.45 / +0.28 vs last tournament
- Matches Played 64 / Group Stage to Final
- Yellow Cards 231 / 3.61 per match
- Red Cards 12 / 0.19 per match
Each card should include a tiny sparkline or simple CSS/SVG line.

Tabs：
- Overview active
- Teams
- Players
- Matches
- Advanced

Analytics grid:
Top Teams by Possession:
- Germany 62.4%
- Spain 60.1%
- Brazil 58.7%
- France 55.8%
- Argentina 54.3%

Top Goal Scorers:
- Kylian Mbappé — France — 7 — 14 shots on target — xG 5.68
- Julián Álvarez — Argentina — 6 — 11 — 4.21
- Álvaro Morata — Spain — 5 — 10 — 3.74
- Richarlison — Brazil — 5 — 9 — 3.41
- Olivier Giroud — France — 4 — 8 — 2.93

Goal Distribution by Minute:
Bar chart:
0-15: 12
16-30: 18
31-45+: 24
46-60: 26
61-75: 22
76-90+: 14

Set Piece Efficiency:
- England 7 / 5.21 / 134%
- Croatia 6 / 4.32 / 139%
- France 5 / 4.15 / 121%
- Portugal 5 / 3.86 / 129%
- Brazil 4 / 3.71 / 108%

Most Efficient Attacks:
- France 18.6%
- Brazil 17.2%
- England 16.4%
- Portugal 15.9%
- Argentina 15.1%

Tournament Trends:
- High-scoring tournament
- Second half impact
- Late drama
- Discipline up

Team Comparison Snapshot:
Brazil vs Sweden:
- Avg Possession 58.7% vs 46.2%
- Pass Accuracy 88.9% vs 81.3%
- Shots per Match 16.2 vs 9.7
- Shots on Target per Match 6.4 vs 3.6
- Goals per Match 2.05 vs 1.18
- Defensive Actions per Match 48.6 vs 42.1

Mobile：
- KPI cards 2-column
- charts become stacked cards
- tables become mobile rows, not wide table overflow

---

# Page 4: About

参考：
`about-reference.png`

Route:
`/about`

页面结构：
1. Header
2. Breadcrumb：Home > About
3. About title + subtitle
4. Hero mission section
5. What we do cards
6. Why it matters cards
7. Trusted data / tech strip
8. How the platform works
9. Our principles accordion/list
10. Trust strip
11. Footer

Title：
`About Us`
Subtitle：
`The future of football intelligence`

Hero left:
`Built for fans, analysts, and smarter match decisions.`

Body:
`World Cup Match Intelligence combines advanced AI models, real-time data, and expert analysis to surface the most meaningful insights from every match. Whether you're tracking live action or planning ahead, we deliver clarity when it matters most.`

Bullets:
- Real-time match intelligence and in-game momentum
- AI-powered predictions with transparent methodology
- Trusted by analysts, media, and football enthusiasts worldwide

Buttons:
- Explore Live Center
- View Pro Reports

Hero right dark mission card:
`Our Mission`
`To make world-class football intelligence accessible to everyone through technology, transparency, and trust.`
Metrics:
- 1M+ Users Worldwide
- 50K+ Matches Analyzed
- 99.9% Uptime
- 24/7 Support

What we do cards:
- AI-Powered Predictions
- Live Match Intelligence
- Pro Reports
- Trusted Data Infrastructure

Why it matters cards:
- Smarter Match Discovery
- Faster In-Game Context
- Better Decision Support
- Professional-Level Insight

Trusted data and modern machine intelligence strip:
可以使用 placeholder brand tiles，不要使用未授权官方品牌 logo。如果已有 logo 授权再替换。
Tiles:
- Official data partner
- Cloud infrastructure built for scale
- AI/ML tools and secure processing
- Data processing and validation
- Machine learning frameworks
- Security & privacy best practices

How the platform works:
1. Select Match
2. Verify Data
3. Run AI Models
4. Unlock Insights

Our principles:
- Privacy First
- Built for Clarity
- Not Betting Focused
- Continuous Updates

Mobile：
- hero becomes single-column
- mission card below text
- cards 1-column
- workflow vertical timeline

---

## 推荐组件结构

请创建：

```txt
components/secondary/SecondaryHeader.tsx
components/secondary/SecondaryFooter.tsx
components/secondary/TrustFeatureStrip.tsx
components/secondary/PageBreadcrumb.tsx
components/secondary/KpiCard.tsx

components/ai-predictions/AIPredictionsPage.tsx
components/ai-predictions/FeaturedPredictionCard.tsx
components/ai-predictions/PredictionBoard.tsx
components/ai-predictions/PredictionRow.tsx
components/ai-predictions/ModelNotes.tsx

components/pro-reports/ProReportsPage.tsx
components/pro-reports/FeaturedReport.tsx
components/pro-reports/ReportCategoryPanel.tsx
components/pro-reports/ReportCard.tsx
components/pro-reports/ReportsIncluded.tsx
components/pro-reports/ExpertStrip.tsx

components/stats/StatsPage.tsx
components/stats/StatsKpiGrid.tsx
components/stats/StatsTabs.tsx
components/stats/PossessionRanking.tsx
components/stats/GoalScorersTable.tsx
components/stats/GoalDistributionChart.tsx
components/stats/SetPieceEfficiency.tsx
components/stats/TeamComparisonSnapshot.tsx

components/about/AboutPage.tsx
components/about/AboutMissionCard.tsx
components/about/AboutFeatureCard.tsx
components/about/PlatformWorkflow.tsx
components/about/AboutPrinciples.tsx

lib/secondary/mockData.ts
```

Routes:
```txt
app/ai-predictions/page.tsx
app/pro-reports/page.tsx
app/stats/page.tsx
app/about/page.tsx
```

---

## 重要交互

基础 hover：
- cards
- buttons
- nav
- report unlock
- view details
- export buttons

不要做真实付费逻辑，按钮可先静态。

---

## 验收要求

完成后运行：

```txt
npm run lint
npm run build
```

输出自检报告：
1. 是否实现 /ai-predictions
2. 是否实现 /pro-reports
3. 是否实现 /stats
4. 是否实现 /about
5. 是否 4 页共享 Header / Footer / Trust Strip
6. 是否 AI Predictions 接近参考图
7. 是否 Pro Reports 接近参考图
8. 是否 Stats 接近参考图
9. 是否 About 接近参考图
10. 是否 mobile responsive
11. 是否没有博彩/赌场视觉
12. 是否没有聊天 UI
13. 是否没有直接把参考图当背景
14. 是否通过 lint/build
