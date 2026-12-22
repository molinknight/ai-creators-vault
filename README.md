# AI 博主精选画廊（AI Creators Vault）

聚合推特（X）与即刻双信源的 AI 创作者与官方机构策展画廊，支持高价值情报双向关联、多视图浏览、浅色 / OLED 暗夜双主题、随机抽卡探索，以及面向 **Muse、小豆、OpenClaw、n8n、Claude Code** 等任意 Personal Agent 的开放接入协议（`/llms.txt`、`/api/creators.json`、`/api/insights.json`、`/rss.xml`）。

## 常用命令

```bash
# 本地启动开发服务器（自动生成 /api/creators.json 与 /rss.xml）
npm run dev

# 校验博主与情报数据（含外键关联、重复与链接检查）
npm run validate:data

# 运行单元测试
npm run test

# 生产构建（含校验 + 导出 + TypeScript 检查 + Vite 打包）
npm run build

# 批量导入 CSV / JSON 博主名单（支持 --dry-run 预览）
npm run import:csv -- --dry-run templates/creators-import-template.csv

# 手动追加一条高价值情报（支持 --dry-run 预览）
npm run add:insight -- --dry-run --json '{"creatorId":"AI-001","platform":"x","title":"示例标题","summary":"示例摘要","whyItMatters":"参考价值","score":5,"domain":"llm-research","tags":["LLM"],"sourceUrl":"https://x.com/karpathy/status/1","publishedAt":"2026-12-20"}'
```

## 部署到 Cloudflare Pages

1. 将仓库推送至 GitHub。
2. 在 Cloudflare Pages 创建项目并连接仓库：
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. 上线后参考 `docs/AI博主精选画廊-Agent接入指南.md`（或点击页面右上角「Agent 接入」按钮），将站点 `/llms.txt` 与通用指令发给 Muse、小豆或任意 Personal Agent 即可启用定时巡检与回写上墙。

## 外部 Agent 接入（纯只读）

- **线上地址**：https://ai-curated.pages.dev
- **一行安装 Agent Skill**（Claude Code / Codex / OpenClaw / Antigravity）：
  ```bash
  npx skills add molinknight/ai-creators-vault
  ```
- **远程只读 MCP 端点**：`https://ai-curated.pages.dev/mcp`（开放 `search_creators`、`get_high_value_insights`、`list_collections`、`get_creator_profile` 4 个只读工具）
- **公开只读接口**：`/llms.txt`、`/api/creators.json`、`/api/insights.json`、`/api/topics.json`、`/api/collections.json`、`/api/recent-posts.json`、`/rss.xml`

## 核心项目文档

- 产品详细需求文档：`docs/product/AI博主精选画廊-产品需求文档.md`
- 跨 AI 迁移与接手指南：`docs/guides/AI博主精选画廊-跨AI迁移与接手指南.md`
- Agent 接入指南：`docs/AI博主精选画廊-Agent接入指南.md`
- Muse 推送提示词：`docs/AI博主精选画廊-Muse推送提示词.md`
