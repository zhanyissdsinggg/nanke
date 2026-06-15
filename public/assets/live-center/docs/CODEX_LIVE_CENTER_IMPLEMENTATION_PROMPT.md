
# Codex Task — Build Live Center Page

你现在是高级前端工程师。不要重新设计，不要自由发挥。请严格按照参考图实现 World Cup Match Intelligence 的 Live Center 页面。

参考图路径：
`public/assets/live-center/design-reference/live-center-final-reference.png`

目标页面：
- `/live/brazil-vs-sweden`
- 或现有项目中 Live Center 详情页对应 route

如果项目已有 live match card 的 `Live Center` 按钮，请把按钮链接到这个详情页。

## 技术栈
- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react
- mock data
- 组件化实现
- 不要使用整张参考图当页面背景
- 不要破坏现有桌面端其他页面
- 页面需要 desktop 优先，同时兼容 mobile responsive

## 素材路径
请把素材包放到：
`public/assets/live-center/`

使用：
- `/assets/live-center/design-reference/live-center-final-reference.png`
- `/assets/live-center/backgrounds/live-center-hero-stadium.png`
- `/assets/live-center/backgrounds/live-center-dark-stadium-card.png`
- `/assets/live-center/backgrounds/live-center-reference-hero-crop.png`
- `/assets/live-center/logos/world-cup-match-intelligence-logo.svg`
- `/assets/live-center/flags/flag-brazil.png`
- `/assets/live-center/flags/flag-sweden.png`
- `/assets/live-center/flags/flag-argentina.png`
- `/assets/live-center/flags/flag-mexico.png`
- `/assets/live-center/flags/flag-france.png`
- `/assets/live-center/flags/flag-australia.png`

## 视觉目标
这是一个高端实时比赛情报页面，不是普通比分页。

关键词：
- clean
- premium sports analytics
- real-time intelligence
- professional dashboard
- dark hero + white content canvas
- data dense but easy to read

禁止：
- 不要博彩/赌场视觉
- 不要聊天 UI
- 不要普通新闻文章页
- 不要低级霓虹
- 不要大面积纯黑
- 不要让 momentum bar 看不懂

## 页面结构
严格按照参考图顺序实现：
1. Header
2. Breadcrumb
3. Page title row
4. Main live match hero panel
5. Two-column content grid：Match Timeline / Live AI Match Intelligence
6. Two-column secondary grid：Player & Team Insights / Related Live Matches
7. Trust feature strip
8. Footer

## Header
高度约 72px。
左侧 Logo。
中间导航：Matches / Live active / AI Predictions / Pro Reports / Stats / About。
右侧：Upgrade to Pro / Sign In / Sign Up。
Live nav active 使用绿色下划线。Sign Up 绿色按钮。Upgrade to Pro 绿色描边按钮。

## Breadcrumb + Title
Breadcrumb：`Home > Live > Brazil vs Sweden`
Title：`Live Center`
旁边 badge：`LIVE NOW`
Subtitle：`Real-time match intelligence, stats, and AI insights`
右侧按钮：`Share Match`

## Main Live Match Hero Panel
容器：
- full container
- 高度约 500px
- 背景使用 stadium dark image
- 深色渐变遮罩
- border-radius 10-12px
- 不要硬边框

顶部信息：
左上：`32'` / `First Half`
中间：Group F / Stadium 974
右上：Weather / cloud icon / 27°C

比分区：
左：Brazil flag / BRA / Brazil
中：0 - 0 / LIVE badge
右：Sweden flag / SWE / Sweden

## Live Momentum 模块
这一块必须做清楚，不要让用户看不懂。

标题：`Live Momentum`

请使用：
- 左侧 label：`Brazil Pressure`
- 右侧 label：`Sweden Pressure`
- 中间左右对抗式 segmented momentum bar
- 左侧绿色代表 Brazil pressure
- 右侧红色代表 Sweden pressure
- 中间圆点代表 current momentum balance
- 下方说明：`Brazil are creating more pressure over the last 10 minutes.`

视觉：
- 绿色 #16C784
- 红色 #EF4444
- 中性段 rgba(255,255,255,0.18)
- 圆点白色，外圈绿色
- label 11px uppercase
- explanation 12px，颜色 #91A4B7

不要只写 Brazil Advantage / Sweden Advantage。

## Stat Cards Row
hero panel 底部放 6 张横向统计卡：
1. Possession：Brazil 64%，Sweden 36%，small donut
2. Shots：5 vs 2
3. On Target：2 vs 1
4. Pass Accuracy：89% vs 81%
5. Corners：3 vs 1
6. Fouls：4 vs 6

要求：
- 深色玻璃感
- 弱边框 rgba(255,255,255,0.10)
- Brazil 数字绿色
- Sweden 数字红色
- lucide icons
- desktop 横向 6 等分
- mobile 2 列 grid

## Match Timeline
左侧大卡。
标题：Match Timeline
右上：Live Updates + green dot

列表：
- 00' Kickoff — The match is underway at Stadium 974.
- 07' Yellow Card — Casemiro (BRA) is shown a yellow card.
- 12' Dangerous Attack — Brazil build sustained pressure down the left flank.
- 18' Shot on Target — Richarlison fires from inside the box, saved.
- 24' Corner — Corner kick to Brazil.
- 28' Injury Stoppage — Play stopped for treatment to Albin Ekdal (SWE).
- 31' Dangerous Attack — Sweden counter quickly, forcing Brazil to defend deep.

要求：左侧垂直时间线、时间 pill、事件卡片、绿色点、View Full Timeline 按钮。

## Live AI Match Intelligence
右侧大卡。
标题：Live AI Match Intelligence
右上：Updated 32' + green dot

第一块：Win Probability
- Brazil Win 58%
- Draw 27%
- Sweden Win 15%
- segmented bar：绿色 / 灰色 / 红色

下面 2x2：
1. AI Lean：Brazil / Moderate / Current advantage
2. Goal Potential：1.42 - 0.48 / Expected goals (xG)
3. Upset Risk：Low / 18% / Sweden chance to win
4. Prediction Shift：+6% / Brazil / Since Kickoff

底部按钮：View Full AI Analysis

## Player & Team Insights
左下大卡。
两列：
- Brazil Key Influence：Vinícius Júnior / Influence Score 7.8 / Dribbles Completed 4 / Key Passes 2 / Shots 1 / Duels Won 5/7
- Sweden Defensive Compactness：CSS heatmap placeholder / Compactness Score 7.1

## Related Live Matches
右下大卡。
包含两个小深色 live cards：
1. ARG 2 - 1 MEX，68'，Group C，Lusail Stadium，Momentum，Possession 58%，Shots 11，On Target 6
2. FRA 1 - 0 AUS，45+2'，Group D，Al Janoub Stadium，Momentum，Possession 62%，Shots 7，On Target 4

## Trust Feature Strip
四列：
1. Real-Time Data
2. AI-Powered Insights
3. Trusted & Secure
4. Pro-Level Analysis

## Footer
深色 footer：
- Logo
- Product / Company / Resources
- Newsletter input + Subscribe button
- Social icons
- © 2024 World Cup Match Intelligence. All rights reserved.

## 推荐组件
创建：
- `components/live-center/LiveCenterPage.tsx`
- `components/live-center/LiveCenterHeader.tsx`
- `components/live-center/LiveHeroPanel.tsx`
- `components/live-center/LiveMomentumBar.tsx`
- `components/live-center/LiveStatCard.tsx`
- `components/live-center/MatchTimeline.tsx`
- `components/live-center/TimelineEvent.tsx`
- `components/live-center/LiveAIInsights.tsx`
- `components/live-center/WinProbabilityCard.tsx`
- `components/live-center/PlayerTeamInsights.tsx`
- `components/live-center/RelatedLiveMatches.tsx`
- `components/live-center/RelatedLiveMatchCard.tsx`
- `components/live-center/TrustFeatureStrip.tsx`
- `components/live-center/LiveCenterFooter.tsx`
- `lib/live-center/mockData.ts`

## Responsive
Desktop：
- max container 1440px
- hero full width
- content grid 55% / 45%
- secondary grid 55% / 45%

Mobile：
- header nav collapse
- hero score area 垂直压缩
- stat cards 2 列 grid
- timeline 和 AI insights 单列
- footer 单列
- 不要横向溢出

## 验收
完成后运行：
- `npm run lint`
- `npm run build`

输出自检报告：
1. 是否实现 Live Center 页面
2. 是否 Live card 的 Live Center 按钮可跳转到该页
3. 是否 hero panel 接近参考图
4. 是否 momentum bar 有清晰解释，不再只有 Advantage
5. 是否 6 个 stat cards 完成
6. 是否 Match Timeline 完成
7. 是否 Live AI Match Intelligence 完成
8. 是否 Player & Team Insights 完成
9. 是否 Related Live Matches 完成
10. 是否 Trust strip 和 Footer 完成
11. 是否 mobile responsive
12. 是否没有博彩/赌场视觉
13. 是否没有聊天 UI
14. 是否通过 lint/build
