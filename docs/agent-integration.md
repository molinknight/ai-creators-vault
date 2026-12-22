# Personal Agent（PA）通用接入指南

本站点采用开放的静态数据协议，不绑定任何单一 AI 平台，可同时接入 **Meta Muse、小豆、OpenClaw、Claude Code、Codex、扣子、n8n** 或你自建的任意 Personal Agent。

---

## 一、标准化只读端点（全平台通用）

部署到 Cloudflare Pages 后，站点自动提供以下 4 个免鉴权只读端点：

- **Agent 自发现协议**：`https://<你的域名>/llms.txt`（把站点根地址或 `/llms.txt` 发给任意 PA 即可自动理解结构）
- **AI 博主名单真源**：`https://<你的域名>/api/creators.json`
- **已收录情报去重源**：`https://<你的域名>/api/insights.json`
- **公开 RSS 2.0 订阅**：`https://<你的域名>/rss.xml`

---

## 二、对话式 PA 通用指令（适用于 Muse / 小豆 / 其他对话式助理）

将 `<你的域名>` 与 `<你的GitHub仓库>` 替换后，直接发给你的 Personal Agent：

```text
请帮我创建一个定时后台任务（每 2 小时运行一次），监控我的 AI 博主名单并完成「个人推送 + 回写画廊」：

1. 读取协议与名单：先读取 https://<你的域名>/llms.txt 了解字段规范，再拉取 https://<你的域名>/api/creators.json 获取最新推特 (X) 与即刻博主列表。
2. 去重过滤：读取 https://<你的域名>/api/insights.json，凡 sourceUrl 已收录的内容直接跳过。
3. 双信源巡检：
   - 推特 (X)：可结合免费公开接口 https://aihot.news/api/mcp（或 /api/v1/items）与名单中的重点 X 博主交叉巡检。
   - 即刻：按名单中的即刻账号巡检最新公开动态。
4. 价值打分（1-5 分）：只保留 4-5 分高价值内容（新模型/新工具发布、AI 编程实战、开源项目、深度产品复盘、出海搞钱与投资判断），过滤日常水贴与纯转发。
5. 个人推送：将 4-5 分内容按「【领域｜分值】博主名（平台）｜一句话结论｜选题/参考价值｜原文链接」推送给我。
6. 回写画廊上墙（可选）：基于原始推文或即刻原帖重新提炼原创中文摘要（不直接搬运第三方聚合站文案），按 llms.txt 中的 CuratedInsight JSON 格式（绑定对应 creatorId）写入仓库 <你的GitHub仓库> 的 src/data/insights.json 数组头部，触发自动发布。
```

---

## 三、开发型 Agent / 自动化工作流接入

- **n8n / 扣子 / Cloudflare Workers**：定时请求 `/api/creators.json` 与 `/api/insights.json` 做增量对比，筛选后调用 GitHub Contents API 更新 `src/data/insights.json`。
- **Claude Code / Codex / OpenClaw**：直接在仓库中调用内置命令：
  - `npm run import:csv -- <名单.csv>`：批量导入并去重合并博主
  - `npm run sync:x`：一键拉取推特高清头像、真实背景板与粉丝数
  - `npm run add:insight -- --json '<JSON>'`：校验外键后追加一条高价值情报
  - `npm run build`：联合校验并重新生成 `/api/*.json`、`/rss.xml` 与 `/llms.txt`
