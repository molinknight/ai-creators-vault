import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const creatorsPath = path.join(rootDir, 'src/data/creators.json');
const insightsPath = path.join(rootDir, 'src/data/insights.json');
const topicsPath = path.join(rootDir, 'src/data/topics.json');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const jsonFlagIdx = args.indexOf('--json');

if (jsonFlagIdx === -1 || !args[jsonFlagIdx + 1]) {
  console.error(
    'Usage: node scripts/add-insight.mjs [--dry-run] --json \'{"creatorId":"AI-001","platform":"x","title":"...","summary":"...","whyItMatters":"...","score":5,"domain":"llm-research","tags":["LLM"],"sourceUrl":"https://x.com/...","publishedAt":"2026-12-20"}\''
  );
  process.exit(1);
}

const payload = JSON.parse(args[jsonFlagIdx + 1]);
const items = Array.isArray(payload) ? payload : [payload];

const creators = JSON.parse(fs.readFileSync(creatorsPath, 'utf-8'));
const creatorIds = new Set(creators.map((c) => c.id));
const topics = fs.existsSync(topicsPath)
  ? JSON.parse(fs.readFileSync(topicsPath, 'utf-8'))
  : [];
const topicIds = new Set(topics.map((t) => t.id));
const insights = JSON.parse(fs.readFileSync(insightsPath, 'utf-8'));
const existingUrls = new Set(insights.map((i) => i.sourceUrl));

const today = new Date().toISOString().slice(0, 10);
const compactDate = today.replace(/-/g, '');
let added = 0;

for (const item of items) {
  if (!creatorIds.has(item.creatorId)) {
    console.error(`Error: creatorId "${item.creatorId}" does not exist in creators.json`);
    process.exit(1);
  }
  if (item.topicId && !topicIds.has(item.topicId)) {
    console.error(`Error: topicId "${item.topicId}" does not exist in topics.json`);
    process.exit(1);
  }
  if (existingUrls.has(item.sourceUrl)) {
    console.log(`[add-insight] Skipped duplicate sourceUrl: ${item.sourceUrl}`);
    continue;
  }
  const record = {
    id: item.id || `INS-${compactDate}-${String(insights.length + 1).padStart(3, '0')}`,
    creatorId: item.creatorId,
    ...(item.topicId ? { topicId: item.topicId } : {}),
    platform: item.platform,
    title: item.title,
    summary: item.summary,
    whyItMatters: item.whyItMatters,
    score: item.score === 5 ? 5 : 4,
    domain: item.domain,
    tags: Array.isArray(item.tags) ? item.tags : [],
    sourceUrl: item.sourceUrl,
    publishedAt: item.publishedAt || today,
    curatedAt: item.curatedAt || today,
  };
  insights.unshift(record);
  existingUrls.add(record.sourceUrl);
  added++;
}

console.log(
  `[add-insight] ${dryRun ? '(DRY RUN) ' : ''}Processed ${items.length} item(s): +${added} added.`
);

if (!dryRun && added > 0) {
  fs.writeFileSync(insightsPath, `${JSON.stringify(insights, null, 2)}\n`, 'utf-8');
  console.log(`[add-insight] Updated src/data/insights.json (total ${insights.length}).`);
}
