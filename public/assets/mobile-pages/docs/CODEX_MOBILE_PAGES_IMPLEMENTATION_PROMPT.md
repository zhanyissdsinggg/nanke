
# Codex Task — Implement Mobile Pages for Matches / Live / AI Predictions / Pro Reports / Stats / About

你现在是高级前端工程师。不要重新设计，不要自由发挥。请严格按照我提供的 6 张手机端参考图，实现 World Cup Match Intelligence 的移动端版本。

参考图路径：

```txt
public/assets/mobile-pages/design-reference/matches-mobile-reference.png
public/assets/mobile-pages/design-reference/live-mobile-reference.png
public/assets/mobile-pages/design-reference/ai-predictions-mobile-reference.png
public/assets/mobile-pages/design-reference/pro-reports-mobile-reference.png
public/assets/mobile-pages/design-reference/stats-mobile-reference.png
public/assets/mobile-pages/design-reference/about-mobile-reference.png
```

目标是：**让现有桌面端页面保留不动，同时在手机端新增一套独立的 mobile UI，而不是把桌面表格硬压缩。**

---

## 目标 pages / routes

请适配以下页面的 mobile 版本：

```txt
/matches
/live
/ai-predictions
/pro-reports
/stats
/about
```

如果项目已有这些 route，请在现有页面中做响应式分支；如果没有则补充页面。

---

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- lucide-react
- mock data
- 组件化实现
- mobile-first responsive branch
- 不要把整张参考图直接当背景图来糊页面
- 保留桌面端当前 UI 结构

---

## 设计原则

这 6 个页面的 mobile 必须共享统一系统：

### 设备目标
- 接近 iPhone 390x844 / 393x852
- 安全区顶部留白
- 底部 Home indicator 留白

### 全局配色
- 页面背景：#020B12 / #06111D
- 内容卡片：#071522 / #0A1825
- 边框：rgba(255,255,255,0.08)
- 主绿色：#16C784
- 金色锁图标：#F2C56B
- 主文字：#F4F7FA
- 辅助文字：#91A4B7

### 样式规则
- 卡片圆角：10-12px
- 按钮圆角：8px
- 卡片不是纯黑，要带轻微球场光影和暗蓝渐变
- 不要高饱和霓虹
- 不要博彩网站风格
- 不要聊天 UI
- 不要把桌面表格硬塞到手机上

### 间距规则
- 页面左右 padding：16-20px
- section gap：16-20px
- 卡片 gap：12px
- Header 高度：70-78px
- Bottom Tab Bar 高度：72-78px

### 字体
- Inter / Geist / Manrope
- 页面标题：22-26px
- 卡片标题：14-16px
- 正文：11-13px
- 辅助：9-11px

---

## 全局 Mobile Shell

请优先封装统一组件：

```txt
components/mobile/MobileShell.tsx
components/mobile/MobileHeader.tsx
components/mobile/MobileBottomTabBar.tsx
components/mobile/MobileSectionTitle.tsx
components/mobile/MobilePageBackground.tsx
```

### Mobile Header
通用规范：
- 左侧 logo
- 右侧根据页面显示 bell / calendar / filter / search / export / menu icon
- 顶部保留状态栏空间
- 不使用桌面横向导航

### Mobile Bottom Tab Bar
固定在底部。
通用 Tab：
- Home
- Live
- Matches
- AI Picks
- Reports

注意：
- 不需要在底部再单独放 Stats/About tab
- Stats 和 About 作为内容页，可通过顶部入口或 menu 进入
- About 页面顶部右侧有 menu icon
- Pro Reports 页底部 Reports 高亮
- AI Predictions 页底部 AI Picks 高亮
- Matches 页底部 Matches 高亮
- Live 页底部 Live 高亮

请避免横向溢出。

---

# 1. Matches Mobile

参考：
`matches-mobile-reference.png`

Route:
`/matches`

页面结构：
- MobileHeader
- 页面标题 `Matches`
- 顶部日期 tabs：Today / Tomorrow / Nov 23 / Nov 24
- Match card list
- MobileBottomTabBar

右上 icon：
- calendar

每张比赛卡：
- 深色卡片
- 顶部：time + group
- 中间：两侧国旗和球队信息，中间 VS
- venue 单独一行
- 下方 3 个指标：
  - AI Confidence
  - Watch Score
  - Confidence Trend
- 底部按钮：`Match Preview`

示例数据：
1. ARG vs MEX — 8:00 PM ET — Group C — Lusail Stadium, Qatar — 82% — 8.6 — +5%
2. FRA vs AUS — 11:00 PM ET — Group D — Al Janoub Stadium, Qatar — 75% — 7.4 — +3%
3. BRA vs SRB — 2:00 PM ET — Group G — Stadium 974, Qatar — 86% — 8.2 — +4%
4. POR vs GHA — 5:00 PM ET — Group H — Education City Stadium, Qatar — 69% — 7.1 — +2%

创建组件：
```txt
components/mobile/matches/MobileDateTabs.tsx
components/mobile/matches/MobileMatchCard.tsx
components/mobile/matches/MobileMetricBadge.tsx
```

---

# 2. Live Mobile

参考：
`live-mobile-reference.png`

Route:
`/live`

页面结构：
- MobileHeader
- 标题：`Live Matches`
- 右侧 live count badge：`3 Live Now`
- segment tabs：All Live / Group Stage / Knockout
- live match cards
- MobileBottomTabBar

右上 icon：
- bell

每张直播卡：
- 顶部 minute badge
- group + venue
- 中部大比分
- 两侧球队国旗和简称
- `Momentum` segmented bar
- 下方指标：
  - Possession
  - Shots
  - On Target
- 底部按钮：`Live Center`

示例：
1. ARG 2-1 MEX — 68' — Group C — Lusail Stadium — possession 58% / shots 11 / on target 6
2. FRA 1-0 AUS — 45+2' — Group D — Al Janoub Stadium — 62 / 7 / 4
3. BRA 0-0 SWE — 32' — Group F — Stadium 974 — 64 / 5 / 2

创建组件：
```txt
components/mobile/live/MobileLiveFilterTabs.tsx
components/mobile/live/MobileLiveMatchCard.tsx
components/mobile/live/MobileMomentumBar.tsx
```

---

# 3. AI Predictions Mobile

参考：
`ai-predictions-mobile-reference.png`

Route:
`/ai-predictions`

页面结构：
- MobileHeader
- 页面标题：`AI Predictions`
- filter pills / segment buttons：All Matches / Group Stage
- prediction card list
- MobileBottomTabBar

右上 icon：
- filter

每张预测卡：
- 顶部：time, group, optional lock icon
- 中间：两队国旗和名称
- 中部三栏：
  - Watch Score
  - AI Lean
  - Confidence
- 底部：Win Probability bar + home/draw/away probability
- 锁定内容保持金色 lock icon

示例：
- ARG vs MEX — 8:00 PM — Group C — Watch Score 8.6 — AI Lean Argentina Strong — Confidence 82% — 62/24/14
- FRA vs AUS — 10:00 PM — Group D — 7.4 — France Strong — 75% — 68/20/12
- ESP vs GER — 11:00 PM — Group E — 7.1 — Spain Moderate — 67% — 50/28/22
- BRA vs SRB — 1:00 AM — Group G — 8.2 — Brazil Strong — 78% — 71/18/11
- POR vs GHA — 2:00 AM — Group H — 6.5 — Portugal Moderate — 64% — 55/26/19

创建组件：
```txt
components/mobile/ai/MobilePredictionFilterTabs.tsx
components/mobile/ai/MobilePredictionCard.tsx
components/mobile/ai/MobileProbabilityBar.tsx
```

---

# 4. Pro Reports Mobile

参考：
`pro-reports-mobile-reference.png`

Route:
`/pro-reports`

页面结构：
- MobileHeader
- 标题：`Pro Reports`
- subtitle：`Exclusive analysis from our expert team`
- 右侧 link：`View All`
- category chips：All Reports / Match Reports / Team Reports / Tournament Reports
- report list cards
- MobileBottomTabBar

右上 icon：
- search

每张报告卡：
- 左侧封面图
- 右侧内容
- badge：Premium / Popular / New
- 标题
- 副标题
- insights 数
- pages 数
- 右侧金色 lock icon

示例：
1. Argentina vs Mexico Tactical Match Report — 26 insights / 18 pages
2. Brazil’s Path to Glory — 24 insights / 24 pages
3. France Attack Report — 20 insights / 20 pages
4. England Set Piece Edge — 16 insights / 16 pages

创建组件：
```txt
components/mobile/reports/MobileReportCategoryTabs.tsx
components/mobile/reports/MobileReportListCard.tsx
components/mobile/reports/MobileLockBadge.tsx
```

---

# 5. Stats Mobile

参考：
`stats-mobile-reference.png`

Route:
`/stats`

页面结构：
- MobileHeader
- 标题：`Stats`
- 右侧按钮：`Export Data`
- top tabs：Overview / Teams / Players / Matches
- KPI card grid
- analytics cards
- MobileBottomTabBar

右上 icon：
- share / export

KPI cards：
- Total Goals 156
- Avg Goals / Match 2.45
- Matches Played 64
- Yellow Cards 231
- Red Cards 12

Analytics cards：
1. Top Teams by Possession
   - Germany 62.4
   - Spain 60.1
   - Brazil 56.7
   - France 55.8
   - Argentina 54.3
2. Top Goal Scorers
   - Mbappé 7
   - Julián Álvarez 6
   - Álvaro Morata 5
   - Bukayo Saka 5
   - Olivier Giroud 4
3. Goal Distribution by Minute
   - 0-15: 12
   - 16-30: 18
   - 31-45+: 24
   - 46-60: 28
   - 61-75: 22
   - 76-90+: 14

重点：
- 统计卡片在 mobile 端改成 1 列内容卡
- KPI 可以 2 列 grid
- 图表用简洁 CSS/SVG 即可
- 不要出现宽表格 overflow

创建组件：
```txt
components/mobile/stats/MobileStatsTabs.tsx
components/mobile/stats/MobileKpiCard.tsx
components/mobile/stats/MobileRankingCard.tsx
components/mobile/stats/MobileBarChartCard.tsx
```

---

# 6. About Mobile

参考：
`about-mobile-reference.png`

Route:
`/about`

页面结构：
- MobileHeader
- Title: `About Us`
- subtitle：`The future of football intelligence`
- hero copy
- mission card
- feature cards list
- workflow timeline
- MobileBottomTabBar

右上 icon：
- menu

Hero 文案：
`Built for fans, analysts, and smarter match decisions.`

正文：
`World Cup Match Intelligence combines advanced AI models, real-time data, and expert analysis to surface the most meaningful insights from every match. Whether you're tracking live stats, analyzing matchups, or making informed decisions—we deliver clarity when it matters most.`

Mission card：
- Our Mission
- 1M+ Users Worldwide
- 50K+ Matches Analyzed
- 99.9% Uptime
- 24/7 Support

Feature list：
- AI-Powered Predictions
- Live Match Intelligence
- Pro Reports
- Trusted Data Infrastructure

Workflow：
1. Select Match
2. Verify Data
3. Run AI Models
4. Unlock Insights

创建组件：
```txt
components/mobile/about/MobileMissionCard.tsx
components/mobile/about/MobileFeatureListCard.tsx
components/mobile/about/MobileWorkflowTimeline.tsx
```

---

## 建议的整体组件结构

```txt
components/mobile/MobileShell.tsx
components/mobile/MobileHeader.tsx
components/mobile/MobileBottomTabBar.tsx

components/mobile/matches/*
components/mobile/live/*
components/mobile/ai/*
components/mobile/reports/*
components/mobile/stats/*
components/mobile/about/*

lib/mobile/mockData.ts
```

---

## 响应式实现要求

非常重要：

1. 桌面端保持你当前已经做好的版本
2. 手机端不要直接复用桌面表格
3. 使用断点分支：
   - desktop: `hidden md:block` 或 `lg:block`
   - mobile: `block md:hidden` 或类似结构
4. 底部 tab bar 固定，不遮挡内容，内容区需额外加底部 padding
5. 不能横向滚动
6. 所有图表和列表必须在 mobile 下可读

---

## 交互要求

仅做轻交互：
- tab active state
- button hover / active state
- card hover / pressed state
- search / filter / export icon button styles
- no real backend needed

---

## 素材路径

把素材包放到：

```txt
public/assets/mobile-pages/
```

可用资源：
- design-reference 下的 6 张手机端参考图
- backgrounds 下的球场背景
- logos 下 logo
- reports 下 4 张报告封面
- flags 下多个圆形国旗
- icons/social 下社媒 icon
- icons/ui/momentum-balance.svg

---

## 验收

完成后运行：

```txt
npm run lint
npm run build
```

输出自检报告：
1. 是否实现 /matches 的 mobile 版本
2. 是否实现 /live 的 mobile 版本
3. 是否实现 /ai-predictions 的 mobile 版本
4. 是否实现 /pro-reports 的 mobile 版本
5. 是否实现 /stats 的 mobile 版本
6. 是否实现 /about 的 mobile 版本
7. 是否使用统一 MobileShell
8. 是否底部 Tab Bar 固定且不遮挡内容
9. 是否没有桌面表格硬压缩到手机
10. 是否没有横向溢出
11. 是否保持深蓝黑 + 绿色高端体育数据产品风格
12. 是否没有博彩/赌场视觉
13. 是否没有聊天 UI
14. 是否通过 lint/build
