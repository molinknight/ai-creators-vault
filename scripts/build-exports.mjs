import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const creatorsPath = path.join(rootDir, 'src/data/creators.json');
const insightsPath = path.join(rootDir, 'src/data/insights.json');
const topicsPath = path.join(rootDir, 'src/data/topics.json');
const collectionsPath = path.join(rootDir, 'src/data/collections.json');
const recentPostsPath = path.join(rootDir, 'src/data/recent-posts.json');
const publicDir = path.join(rootDir, 'public');
const apiDir = path.join(publicDir, 'api');

fs.mkdirSync(apiDir, { recursive: true });

const creators = JSON.parse(fs.readFileSync(creatorsPath, 'utf-8'));
const insights = JSON.parse(fs.readFileSync(insightsPath, 'utf-8'));
const topics = fs.existsSync(topicsPath)
  ? JSON.parse(fs.readFileSync(topicsPath, 'utf-8'))
  : [];
const collections = fs.existsSync(collectionsPath)
  ? JSON.parse(fs.readFileSync(collectionsPath, 'utf-8'))
  : [];
const recentPosts = fs.existsSync(recentPostsPath)
  ? JSON.parse(fs.readFileSync(recentPostsPath, 'utf-8'))
  : [];
const creatorMap = new Map(creators.map((c) => [c.id, c]));

const exportedCreators = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  total: creators.length,
  creators: creators.map((c) => ({
    id: c.id,
    name: c.name,
    aliases: c.aliases ?? [],
    entityType: c.entityType,
    tier: c.tier,
    status: c.status,
    domains: c.domains,
    tags: c.tags,
    curatorNote: c.curatorNote,
    platforms: c.platforms,
    ...(c.github ? { github: c.github } : {}),
    ...(c.lastActiveAt ? { lastActiveAt: c.lastActiveAt } : {}),
  })),
};

const sortedInsights = [...insights].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt)
);

const exportedInsights = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  total: sortedInsights.length,
  insights: sortedInsights.map((ins) => {
    const creator = creatorMap.get(ins.creatorId);
    return {
      ...ins,
      creatorName: creator?.name ?? ins.creatorId,
      creatorEntityType: creator?.entityType ?? 'individual',
    };
  }),
};

const exportedTopics = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  total: topics.length,
  topics: topics.map((t) => {
    const linked = sortedInsights.filter((ins) => ins.topicId === t.id);
    return {
      ...t,
      insightCount: linked.length,
      creatorIds: [...new Set(linked.map((ins) => ins.creatorId))],
      insightIds: linked.map((ins) => ins.id),
    };
  }),
};

const exportedCollections = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  total: collections.length,
  collections: collections.map((col) => ({
    ...col,
    creatorCount: col.creatorIds.length,
    creators: col.creatorIds
      .map((id) => creatorMap.get(id))
      .filter(Boolean)
      .map((c) => ({ id: c.id, name: c.name, platforms: c.platforms })),
  })),
};

fs.writeFileSync(
  path.join(apiDir, 'creators.json'),
  `${JSON.stringify(exportedCreators, null, 2)}\n`,
  'utf-8'
);
fs.writeFileSync(
  path.join(apiDir, 'insights.json'),
  `${JSON.stringify(exportedInsights, null, 2)}\n`,
  'utf-8'
);
fs.writeFileSync(
  path.join(apiDir, 'topics.json'),
  `${JSON.stringify(exportedTopics, null, 2)}\n`,
  'utf-8'
);
const exportedRecentPosts = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  total: recentPosts.length,
  posts: recentPosts,
};

fs.writeFileSync(
  path.join(apiDir, 'collections.json'),
  `${JSON.stringify(exportedCollections, null, 2)}\n`,
  'utf-8'
);
fs.writeFileSync(
  path.join(apiDir, 'recent-posts.json'),
  `${JSON.stringify(exportedRecentPosts, null, 2)}\n`,
  'utf-8'
);

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const siteUrl = process.env.SITE_URL || 'https://ai-creators-vault.pages.dev';
const rssItems = sortedInsights
  .slice(0, 50)
  .map((ins) => {
    const creator = creatorMap.get(ins.creatorId);
    const author = creator ? creator.name : ins.creatorId;
    const platformLabel = ins.platform === 'x' ? 'X (Twitter)' : '即刻';
    const pubDate = new Date(ins.publishedAt).toUTCString();
    const description = `[${ins.score}分 · ${platformLabel}] ${ins.summary}\n\n参考价值：${ins.whyItMatters}`;
    return `    <item>
      <title>${escapeXml(`[${author}] ${ins.title}`)}</title>
      <link>${escapeXml(ins.sourceUrl)}</link>
      <guid isPermaLink="false">${escapeXml(ins.id)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(description)}</description>
      <category>${escapeXml(ins.domain)}</category>
    </item>`;
  })
  .join('\n');

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>AI 博主精选画廊 · 高价值情报流</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>聚合推特 (X) 与即刻 AI 创作者的高价值精选动态</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(publicDir, 'rss.xml'), rssXml, 'utf-8');

const llmsTxt = `# AI 博主精选画廊 · Personal Agent 通用接入说明 (llms.txt)

> 策展人：molin (https://x.com/MrMervian)
> 面向 Meta Muse、小豆、OpenClaw、Claude Code、Codex、n8n 等任意 Personal Agent 的只读数据源与回写协议说明。

## 公开只读端点
- 博主名单真源 (JSON): ${siteUrl}/api/creators.json
- 已收录高价值情报 (JSON): ${siteUrl}/api/insights.json
- 多信源话题聚合 (JSON): ${siteUrl}/api/topics.json
- 策展主题清单 (JSON): ${siteUrl}/api/collections.json
- 近期动态纯标题索引 (JSON): ${siteUrl}/api/recent-posts.json
- 高价值情报订阅 (RSS 2.0): ${siteUrl}/rss.xml

## 当前数据概览
- 已归档 AI 信源总数: ${creators.length}（涵盖 X / 推特、即刻、YouTube 与一手博客/官网，区分个人博主与官方机构，分层为头部 / 精选 / 实战 / 素人宝藏）
- 已收录高价值情报数: ${sortedInsights.length}（其中聚合为 ${topics.length} 组多信源热议话题）
- 支持领域枚举 (domain): llm-research | ai-coding | indie-product | ai-business | ai-media | tools-agent

## 跨平台去重与同人合并规范（录入新信源必读）
1. **优先以主页外链互证认人**：录入新博主前，先检查其简介 (Bio) 中挂载的 YouTube、个人博客、GitHub、即刻或 X 外链；只要指向同一主体，必须合并到既有 \`CreatorProfile\` 的 \`platforms\` 下，严禁拆成两张重复卡片。
2. **多平台异名兼容**：同一人在不同平台使用不同名称时，策展主展示名固定存于 \`name\`，各平台独立昵称分别写入 \`platforms.<platform>.handle\`，并将常见中英文简称、曾用名补齐至 \`aliases\` 数组，确保全局搜索可命中同一档案。
3. **粉丝数独立存储，不做跨平台相加**：各平台在 \`platforms.<platform>.followers\` 与 \`followersLabel\` 独立记录本平台粉丝数；前台按当前筛选平台动态排序，全平台视图按单平台最高粉丝数排序。
4. **写入前必跑碰撞校验**：执行 \`npm run validate\`，确保无跨平台 URL / handle 重复报错，并核对终端输出的相似主体预警（\`WARN\`）。

## Personal Agent 推荐巡检与推送流程
1. 读取 ${siteUrl}/api/creators.json 获取最新博主名单（含 id、name、aliases、entityType、tier、domains、platforms.x / jike / youtube / blog 与 rssUrl）。
2. 读取 ${siteUrl}/api/insights.json、${siteUrl}/api/topics.json 与 ${siteUrl}/api/recent-posts.json 获取已收录的 sourceUrl 与已有话题列表，用于去重和同话题归组。
3. **双轨巡检方式**：
   - **YouTube / 官方博客 / AI News**：直接读取名单中自带的免费官方 \`rssUrl\`，只提取标题、发布时间与原链接（绝不搬运全文或绕过付费墙）。
   - **推特 (X)**：可通过开源 FxTwitter RSS 读取公开推文、长文与互动数据，格式为 \`https://fxtwitter.com/<username>/feed.xml?count=5\`（文档：https://docs.fxembed.com）。公共域名存在频率限制，建议优先分批慢速巡检头部高频信源（单次间隔 >= 900ms），或自行部署开源 FxEmbed Cloudflare Worker 私有实例。
   - **即刻**：按名单中 \`platforms.jike\` 主页巡检。
4. **高信噪比筛选标准（1-5 分，仅保留 4-5 分干货）**：
   - **超额爆款识别**：优先筛选单条互动量明显超过该账号日常均值的异常爆款，或含一线实测数据、开源代码、完整复盘的硬核内容。
   - **原始信源溯源**：同一事件有多个账号转发或热议时，优先追溯最初发布源头（如官方博客、原论文、首发长推）。
   - **三层推送节奏**：日常推送过去 24 小时精选简报（附原文链接与可落地参考价值）；每周日汇总过去 7 天快速升温的赛道/话题趋势；并根据用户反馈动态调整不同信源的关注权重。
5. 如需同步上墙至画廊，请基于原帖撰写原创中文标题、摘要与参考价值，按以下 JSON 结构追加写入仓库 src/data/insights.json 数组头部；普通日常更新（2-3 分）可仅以纯标题索引形式写入 src/data/recent-posts.json。
   - **同事件归组红线**：仅当多位信源明确讨论**同一具体事件**（同一模型/产品发布、同一开源项目、同一篇爆款长推或同一具体行业争议）时，才绑定同一个 topicId 自动聚合成话题圆桌；仅仅属于同一大领域（例如都在聊「AI 编程」或「副业搞钱」）绝不强行聚合，请留空 topicId 各自作为独立单卡展示。

\`\`\`json
{
  "id": "INS-YYYYMMDD-001",
  "creatorId": "AI-001",
  "topicId": "TOPIC-202612-001",
  "platform": "x",
  "title": "一句话原创中文标题",
  "summary": "基于原帖提炼的 1-2 句高价值摘要",
  "whyItMatters": "对产品人 / 开发者 / 投资人的参考价值",
  "score": 5,
  "domain": "llm-research",
  "tags": ["标签1", "标签2"],
  "sourceUrl": "https://x.com/...",
  "publishedAt": "2026-12-20T12:00:00+08:00",
  "curatedAt": "2026-12-20"
}
\`\`\`
`;

fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf-8');

console.log(
  `[build-exports] Exported ${creators.length} creators, ${sortedInsights.length} insights, ${topics.length} topics, ${collections.length} collections, public/rss.xml, and public/llms.txt.`
);
