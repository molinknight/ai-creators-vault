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

const siteUrl = process.env.SITE_URL || 'https://ai-curated.pages.dev';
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

const llmsTxt = `# AI 博主精选画廊 · Personal Agent 公开只读接入说明 (llms.txt)

> 策展人：molin (https://x.com/MrMervian)
> 面向 Meta Muse、小豆、OpenClaw、Claude Code、Codex、n8n 等任意 Personal Agent 的公开只读数据源协议说明（站点内容维护与回写仅限策展人本人仓库权限）。

## 公开只读端点
- 远程只读 MCP (Streamable HTTP JSON-RPC 2.0): ${siteUrl}/mcp
- 一键安装 Agent Skill: \`npx skills add molinknight/ai-creators-vault\`
- 博主名单真源 (JSON): ${siteUrl}/api/creators.json
- 已收录高价值情报 (JSON): ${siteUrl}/api/insights.json
- 多信源话题聚合 (JSON): ${siteUrl}/api/topics.json
- 策展主题清单 (JSON): ${siteUrl}/api/collections.json
- 近期动态纯标题索引 (JSON): ${siteUrl}/api/recent-posts.json
- 高价值情报订阅 (RSS 2.0): ${siteUrl}/rss.xml

## 当前数据概览
- 已归档 AI 信源总数: ${creators.length}（涵盖 X / 推特、即刻、YouTube、一手博客/官网与 GitHub，区分个人博主与官方机构，分层为头部 / 精选 / 实战 / 素人宝藏）
- 已收录高价值情报数: ${sortedInsights.length}（其中聚合为 ${topics.length} 组多信源热议话题）
- 支持领域枚举 (domain): llm-research | ai-coding | indie-product | ai-business | ai-media | tools-agent

## Personal Agent 推荐只读巡检与个人推送流程
1. 读取 ${siteUrl}/api/creators.json 获取最新博主名单（含 id、name、aliases、entityType、tier、domains、platforms.x / jike / youtube / blog 与 rssUrl）。
2. 读取 ${siteUrl}/api/insights.json、${siteUrl}/api/topics.json 与 ${siteUrl}/api/recent-posts.json，直接消费站点已筛选的 4-5 分精选情报，或将其 sourceUrl 用作自主巡检的去重基准。
3. **双轨自主巡检方式（可选）**：
   - **YouTube / 官方博客 / AI News**：直接读取名单中自带的免费官方 \`rssUrl\`，只提取标题、发布时间与原链接（绝不搬运全文或绕过付费墙）。
   - **推特 (X)**：可通过开源 FxTwitter RSS 读取公开推文、长文与互动数据，格式为 \`https://fxtwitter.com/<username>/feed.xml?count=5\`（文档：https://docs.fxembed.com）。公共域名存在频率限制，建议优先分批慢速巡检头部高频信源（单次间隔 >= 900ms），或自行部署开源 FxEmbed Cloudflare Worker 私有实例。
   - **即刻**：按名单中 \`platforms.jike\` 主页巡检。
4. **高信噪比筛选标准（1-5 分，仅保留 4-5 分干货）**：
   - **超额爆款识别**：优先筛选单条互动量明显超过该账号日常均值的异常爆款，或含一线实测数据、开源代码、完整复盘的硬核内容。
   - **原始信源溯源**：同一事件有多个账号转发或热议时，优先追溯最初发布源头（如官方博客、原论文、首发长推）。
   - **三层推送节奏**：日常推送过去 24 小时精选简报（附原文链接与可落地参考价值）；每周日汇总过去 7 天快速升温的赛道/话题趋势；并根据用户反馈动态调整不同信源的关注权重。
`;

fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf-8');

console.log(
  `[build-exports] Exported ${creators.length} creators, ${sortedInsights.length} insights, ${topics.length} topics, ${collections.length} collections, public/rss.xml, and public/llms.txt.`
);
