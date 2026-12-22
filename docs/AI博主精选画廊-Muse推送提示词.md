# Meta Muse 定时巡检、个人推送与自动回写画廊配置指南

本站点负责公开展示与维护唯一一份 AI 博主名单真源（`/api/creators.json`），你的 **Meta Muse** 负责后台定时巡检推特（X）与即刻、价值打分、向你个人实时推送，并将 4--5 分高价值内容基于原帖提炼后自动回写到 GitHub 仓库的 `src/data/insights.json`，触发 Cloudflare Pages 自动部署上墙。

---

## 一、上线前准备

1. 将本项目推送到你的 GitHub 仓库，并在 Cloudflare Pages 绑定该仓库（Build command：`npm run build`，Output directory：`dist`）。
2. 部署完成后确认以下三个公开只读端点可访问：
   - 名单真源：`https://<你的域名>/api/creators.json`
   - 已收录去重源：`https://<你的域名>/api/insights.json`
   - 公开订阅源：`https://<你的域名>/rss.xml`
3. （可选）在 Muse 中接入 `aihot.news` 免费公开 MCP Server（`https://aihot.news/api/mcp`），作为推特（X）侧个人非商业线索雷达。

---

## 二、直接发给 Muse 的完整配置指令

将下方模板中的 `<你的域名>` 与 `<你的GitHub仓库>` 替换后，直接发给 Muse：

```text
请帮我创建一个定时后台任务（每 2 小时运行一次），监控我的 AI 博主名单并完成「个人推送 + 回写画廊上墙」：

【1. 读取最新名单与去重列表】
- 名单源：https://<你的域名>/api/creators.json
- 已收录情报：https://<你的域名>/api/insights.json（凡 sourceUrl 已存在的内容直接跳过）

【2. 双信源巡检策略】
- 推特 (X) 信源：优先通过 https://aihot.news/api/mcp（或 GET https://aihot.news/api/v1/items?mode=selected&window=24h，需携带 gzip 压缩头）获取过去 24 小时 AI 圈热点线索，并与名单中的 X 账号交叉匹配；对名单里未覆盖的重点 X 博主补充检查。
- 即刻信源：按名单中各博主的即刻账号巡检最新公开动态。

【3. 价值打分标准（1-5 分）】
- 5 分（重磅）：重要模型/开源项目发布、一线作者的 AI 编程/Agent 深度实战方法论、可验证的一手行业数据。
- 4 分（干货）：高质量工具评测、清晰的产品复盘、可直接复用的 Prompt / 工作流技巧。
- 1-3 分（过滤）：纯转发无观点、情绪化吐槽、短句打卡、广告推广 -- 全部过滤不推送。

【4. 个人实时推送（仅发给我）】
- 将 4-5 分内容按以下紧凑格式推送给我（Muse App 或个人微信桥接）：
  【领域｜X分】博主名（平台）
  结论：一句话核心要点
  价值：为什么值得看 / 选题角度
  原文：原推文或即刻链接

【5. 合规回写画廊上墙（GitHub 自动部署）】
- 对每条 4-5 分内容，务必基于原始推文或即刻原帖，用我自己的口吻重新提炼原创中文标题、摘要与参考价值（严禁直接照搬任何第三方聚合站的摘要文案）。
- 按以下 JSON 结构，通过 GitHub API 追加到仓库 <你的GitHub仓库> 的 src/data/insights.json 数组头部（确保 creatorId 与 creators.json 严格一致）：
{
  "id": "INS-YYYYMMDD-序号",
  "creatorId": "AI-001",
  "platform": "x",
  "title": "一句话原创中文标题",
  "summary": "基于原帖提炼的 1-2 句高价值摘要",
  "whyItMatters": "对产品人/开发者的参考或选题价值",
  "score": 5,
  "domain": "llm-research",
  "tags": ["标签1", "标签2"],
  "sourceUrl": "https://x.com/... 或即刻原帖链接",
  "publishedAt": "2026-12-20T12:00:00+08:00",
  "curatedAt": "2026-12-20"
}
```

---

## 三、合规提示

- `aihot.news` 的免费公开接口仅限个人非商业使用，作为你个人 Muse 的上游线索雷达完全合规；回写到面向公众的画廊网页时，必须基于原帖重新撰写原创摘要并直链原帖。
- 如未来希望直接在公开站点展示 AIHOT 原文摘要，请先联系 `agent@virxact.com` 取得书面授权。
