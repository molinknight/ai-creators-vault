# 跨 AI 迁移与项目接手指南 (HANDOFF)

> **适用对象**：Claude Code、Codex、Antigravity 或任何新接手本仓库的 AI Agent 与开发者
> **最后更新**：2026-12-22

---

## 1. 快速上手（1 分钟了解全局）

1. 先读根目录 [AGENTS.md](../../AGENTS.md) 了解硬性红线与常用命令。
2. 再读 [AI博主精选画廊-产品需求文档.md](../product/AI博主精选画廊-产品需求文档.md) 掌握全站 3 大板块、抽屉模块、数据模型与双轨巡检机制。
3. 查当前最新进度与下一步待办，读 [ROADMAP.md](../../ROADMAP.md)。

## 2. 技术栈与当前快照

- **技术栈**：Vite 6 + React 19 + TypeScript 5.8 + Tailwind CSS v4 + Lucide Icons + Vitest 3（纯静态 SPA，零后端数据库，构建产物在 `dist/`）。
- **数据真源规模**：
  - `src/data/creators.json`：238 位 AI 信源（X / 即刻 / YouTube / 一手博客 / GitHub，其中 23 位多平台打通，16 条已配免费官方 `rssUrl`）。
  - `src/data/insights.json`：24 条 4--5 分精选动态。
  - `src/data/topics.json`：2 组严格同事件多信源聚合话题。
  - `src/data/collections.json`：5 组场景主题清单。
  - `src/data/recent-posts.json`：合规纯标题近期动态索引（由 `npm run sync:rss` 自动生成与更新）。
- **测试与校验基线**：`npm run test` + `npm run build`（自动串联 `validate-data.mjs` -> `build-exports.mjs` -> `tsc -b` -> `vite build`）。

## 3. 已定决策与避坑清单（不要走回头路）

- **配色红线**：浅色温润纸白（`#f6f5f2`）+ 暗夜纯黑 OLED（`#000000`）+ 鸢尾紫小面积点缀（`#4f46e5` / `#9fa8ff`）+ 中性墨黑描边按钮（`.btn-visit-primary`）。已明确否决香槟金、暖红/陶土色作为全站主色。
- **文案与身份**：保留「策展人 | molin」并关联 `https://x.com/MrMervian`（已否决「主理人」）；公开页面空状态禁止暴露内部 PA 巡检口吻。
- **详情抽屉顺序**：模块 1 必须先连贯展示客观资料（主名 -> 别名 -> 简介 -> 标签），末尾再用左竖线引用块放「策展推荐」，不可把简介与名字劈开；顶部保留 `ARCHIVE CERTIFIED · AI-VAULT-<ID>` 档案馆胶囊，底部各平台按钮平等并列。
- **数据防重**：`validate-data.mjs` 目前会对 `AI-008 Anthropic <-> AI-218 Claude` 与 `AI-013 黄叔 <-> AI-080 AI产品黄叔` 输出软预警（`WARN`），属于有意保留供策展人人工裁决，切勿擅自删除任何一条数据。
- **历史遗留未用文件**：`src/components/MuseGuideModal.tsx` 与 `src/components/LiveTicker.tsx` 为旧版遗留组件，未经用户明确确认删除前保持不动。
- **FxTwitter 限流**：公共 `api.fxtwitter.com` / `fxtwitter.com` 连续请求超过 6--10 次易触发 429 限流，`sync:x` 与 `sync:rss --include-x` 必须礼貌间隔且遇 429 自动暂停。

## 4. 数据维护与运营工作流

- **同步免费官方 RSS 近期动态**：
  ```bash
  npm run sync:rss
  # 可选：慢速补拉头部 X 博主的 FxTwitter RSS
  npm run sync:rss -- --include-x --x-limit=15
  ```
- **补齐 X 高清头像与粉丝数**：
  ```bash
  npm run sync:x
  ```
- **追加单条高价值情报**：
  ```bash
  npm run add:insight -- --json '{"creatorId":"AI-001","platform":"x","title":"...","summary":"...","whyItMatters":"...","score":5,"domain":"llm-research","tags":["LLM"],"sourceUrl":"https://x.com/...","publishedAt":"2026-12-22T10:00:00+08:00"}'
  ```
- **提交前标准验收**：
  ```bash
  npm run test && npm run build
  ```
  同时记得同步更新 `docs/product/AI博主精选画廊-产品需求文档.md`（如有功能/规则变更）与 `ROADMAP.md`（如有里程碑变更）。

## 5. 部署上线与 Muse 对接

1. **Cloudflare Pages 托管**：连接本 GitHub 仓库，Build command 填 `npm run build`，Build output directory 填 `dist`，Node 版本建议 `>= 20`。
2. **自定义或默认公网域名**：上线后在构建环境变量配置 `SITE_URL=https://<你的域名>`，`build-exports.mjs` 会自动把正确域名写入 `/llms.txt` 与 `/rss.xml`。
3. **接入 Meta Muse / Personal Agent**：将 `https://<你的域名>/llms.txt` 与「Agent 接入」弹窗中的对话式 PA 提示词复制给 Muse，先用 5--10 位头部信源做冒烟测试，跑通后开启每日定时巡检与周日趋势汇总。
4. **后续自动化可选增强**：可加一个 GitHub Actions 定时任务每天跑一次 `npm run sync:rss` 并自动提交更新 `src/data/recent-posts.json`，零成本触发 Cloudflare Pages 自动刷新。

## 6. 推荐下一阶段迭代项

1. 为库里开源主力博主/机构（Karpathy、Simon Willison、Vercel、Hugging Face、LangChain、Qwen、Kimi 等）批量补齐 `github` 官方地址，并评估是否在卡片外层直接露出。
2. 补齐剩余 14 位新 X 信源的高清头像与头图（`npm run sync:x` 错峰补跑）。
3. 接入 Cloudflare Pages 正式公网域名并完成 Meta Muse 真实定时推送闭环。
4. 确认 `AI-013 黄叔` 与 `AI-080 AI产品黄叔` 是否合并归档。
