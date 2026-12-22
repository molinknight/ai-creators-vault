---
name: ai-curated-radar
description: >
  Connect any AI agent (Claude Code, Codex, OpenClaw, Antigravity, Muse) to the
  AI Creators Vault (https://ai-curated.pages.dev) curated read-only source
  directory. Use when the user asks to discover top AI creators or labs across
  X/Twitter, Jike, YouTube, official blogs, and GitHub; review curated 4-5 star
  AI insights and multi-source event roundtables; browse scenario collections;
  or run a daily/weekly personal AI intelligence briefing using curated sources.
---

# AI Curated Radar -- 跨平台 AI 信源策展与个人情报雷达

> 官方只读真源：https://ai-curated.pages.dev （策展人：molin，https://x.com/MrMervian ）
> 本技能为**纯只读消费与个人巡检技能**，不会向远端站点写入任何数据。

## 公开只读数据源

所有端点免鉴权、全球 CDN 加速，直接 HTTP GET 读取即可：

- 智能体协议说明：`https://ai-curated.pages.dev/llms.txt`
- 238+ 跨平台 AI 信源真源：`https://ai-curated.pages.dev/api/creators.json`
- 4--5 分高价值精选情报：`https://ai-curated.pages.dev/api/insights.json`
- 多信源同事件热议话题：`https://ai-curated.pages.dev/api/topics.json`
- 场景化策展主题清单：`https://ai-curated.pages.dev/api/collections.json`
- 近期动态纯标题索引：`https://ai-curated.pages.dev/api/recent-posts.json`
- RSS 2.0 订阅源：`https://ai-curated.pages.dev/rss.xml`
- 远程只读 MCP 端点：`https://ai-curated.pages.dev/mcp`

## 三大核心用法

### 1. 找人 / 查某领域高质量 AI 信源
1. 读取 `https://ai-curated.pages.dev/api/creators.json`（或按场景先读 `/api/collections.json`）。
2. 按 `domains`（`llm-research`、`ai-coding`、`indie-product`、`ai-business`、`ai-media`、`tools-agent`）、`platforms`（`x`、`jike`、`youtube`、`blog`）、`entityType`（`individual`、`organization`）或 `tier`（`top`、`featured`、`rising`、`grassroots`）筛选。
3. 输出推荐名单时，附上博主主名、平台主页直链、独立平台粉丝数与策展推荐理由，不做跨平台粉丝相加。

### 2. 获取今日高价值 AI 情报与多信源热议
1. 读取 `https://ai-curated.pages.dev/api/insights.json` 与 `https://ai-curated.pages.dev/api/topics.json`。
2. 优先呈现共享 `topicId` 且含 2 位以上独立信源讨论同一具体事件的话题圆桌，对比各方观点差异；再按评分（5 分优先）和时间倒序列出独立重磅情报。
3. 每条必须保留原始链接（`sourceUrl`），严禁虚构不存在的链接或数据。

### 3. 搭建个人每日情报简报与每周趋势巡检
当用户要求「每天定时帮我追踪 AI 前沿」或「用这套信源出今日简报」时，执行以下双轨只读流程：
1. **拉取最新名单**：读取 `https://ai-curated.pages.dev/api/creators.json` 与 `/api/insights.json`（用于去重）。
2. **双轨低风控巡检**：
   - **YouTube / 官方博客 / AI News**：直接拉取信源自带的免费官方 `rssUrl`，**仅提取标题、发布时间与原链接，绝不搬运全文或绕过付费墙**。
   - **推特 (X)**：可通过开源 FxTwitter RSS（`https://fxtwitter.com/<handle>/feed.xml?count=5`）慢速分批巡检重点公开 X 信源（单次间隔 >= 900ms，遇 429 礼貌停止）。
   - **即刻**：按 `platforms.jike` 主页公开信息巡检。
3. **高信噪比筛选标准（1--5 分，仅推 4--5 分）**：
   - **超额爆款识别**：优先筛选单条互动显著高于该账号日常均值、或含一线实测数据/开源代码/完整复盘的内容。
   - **原始信源溯源**：多人热议同一事件时，优先追溯最初首发源头（官方博客、原论文或首发长推）。
   - **宁缺毋滥**：过滤纯情绪宣泄、二手搬运和低质营销。
4. **结构化输出给用户本人**：
   - 日简报格式：`【领域｜分值】博主名（平台）｜一句话核心结论｜可落地参考价值｜原文直链`。
   - 周复盘（可选）：汇总过去 7 天快速升温的 3 个技术或商业趋势，并根据用户反馈微调重点关注的信源权重。
