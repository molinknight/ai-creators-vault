# AGENTS.md -- AI 博主精选画廊 (ai-creators-vault)

## 项目定位

面向 AI 产品人、开发者与自媒体创作者的**跨平台 AI 信源策展档案馆与高价值情报站**（策展人：[molin](https://x.com/MrMervian)）。纯前端静态架构（Vite + React 19 + TypeScript + Tailwind CSS v4），目标托管于 GitHub + Cloudflare Pages，同时向 Meta Muse、小豆、OpenClaw、Claude Code、Codex、n8n 等 Personal Agent 暴露标准只读协议（`/llms.txt`、`/api/*.json`、`/rss.xml`）。

## 核心目录职责

- `src/data/`：站点真源数据（`creators.json`、`insights.json`、`topics.json`、`collections.json`、`recent-posts.json`）。
- `src/services/vaultRepository.ts`：数据仓、多平台主阵地判定、按平台排序、活跃度与话题热度计算、反向清单关联、相似信源推荐。
- `src/hooks/useVaultFilter.ts`：全站检索、多维筛选与上下文感知排序引擎。
- `src/components/`：核心 UI 模块（`Header`、`HeroSpotlight`、`FilterToolbar`、`CreatorCard`、`CreatorListRow`、`CreatorDrawer`、`TodayBriefing`、`InsightFeed`、`CollectionsView`、`GachaModal`、`AgentGuideModal`、`Footer`）。
- `scripts/`：数据校验（`validate-data.mjs`）、静态 API/RSS/llms.txt 导出（`build-exports.mjs`）、合规 RSS 纯标题拉取（`sync-rss.mjs`）、X 资料同步（`sync-x-profiles.mjs`）、CSV 导入与情报追加工具。
- `docs/product/AI博主精选画廊-产品需求文档.md`：**现行产品详细需求文档（真源）**。
- `docs/guides/AI博主精选画廊-跨AI迁移与接手指南.md`：跨 AI 迁移与接手指南。

## 强制同步约定

- **PRD 同步铁律**：以后每次新增、修改或下线任何产品功能、交互逻辑、数据字段、协议规范或设计规则，**必须同步更新 `docs/product/AI博主精选画廊-产品需求文档.md`** 并在文末版本记录中留痕，保持文档与代码严格一致。
- **双主题视觉验收**：所有 UI 改动必须在真实浏览器中同时验收**浅色模式（温润纸白）**与**暗夜模式（纯黑 OLED）**，禁止只凭编译通过判定完成。

## 产品与设计红线（已定决策，切勿走回头路）

1. **视觉克制**：浅色模式为温润纸白（`#f6f5f2` + `#ffffff` 卡片），暗夜模式为纯黑 OLED（`#000000` + `#0e0e10` 卡片）；主点缀色为**鸢尾紫**（`#4f46e5` / `#9fa8ff`），仅用于小面积克制点缀（`@handle` 悬停下划线、小图标、微光点缀），所有外链按钮统一中性墨黑描边胶囊（`.btn-visit-primary`）。已否决香槟金、暖红/陶土色作为全站主色。
2. **官方平台品牌色**：卡片与抽屉内的平台角标必须保持官方原色（X 黑 `#0F172A`、即刻黄 `#FFE411`、YouTube 红 `#E62117`、博客橙 `#EA580C`、GitHub 深灰 `#24292F`）；筛选栏统一使用单色线性图标。
3. **三板块清晰分离**：默认首页为「博主画廊」，「高价值情报」与「主题清单」为独立顶栏板块，不把情报流混入博主画廊首页。
4. **同事件归组红线**：`topics.json` 仅聚合明确讨论**同一具体事件**的多信源观点，严禁按大领域强行归组。
5. **多平台粉丝与防重**：绝不做跨平台粉丝相加；列表按当前筛选平台动态展示与排序；入库前必须跑 `npm run validate:data` 防重。
6. **内容合规红线**：`recent-posts.json` 与 `sync:rss` **只允许提取并存储 `title`、`url`、`publishedAt` 纯索引字段**，严禁搬运全文正文、多媒体或绕过付费墙；面向公开访客的文案不得暴露内部 PA 巡检口吻。
7. **策展人署名**：保留「策展人 | molin」并关联 `https://x.com/MrMervian`，不使用「主理人」。

## 常用命令与验证

- 安装依赖：`npm install`
- 本地开发：`npm run dev`
- 单元测试：`npm run test`
- 数据校验：`npm run validate:data`
- 免费 RSS 纯索引拉取：`npm run sync:rss`（可选 `-- --include-x --x-limit=15` 慢速补拉头部 X）
- 完整构建（校验 + 导出 + 类型检查 + 打包）：`npm run build`
- 本地预览：`npm run preview`（默认 `http://127.0.0.1:4173/`）
