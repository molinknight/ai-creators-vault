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

const VALID_DOMAINS = new Set([
  'llm-research',
  'ai-coding',
  'indie-product',
  'ai-media',
  'tools-agent',
  'ai-business',
]);
const VALID_ENTITY_TYPES = new Set(['individual', 'organization']);
const VALID_TIERS = new Set(['top', 'featured', 'rising', 'grassroots']);
const VALID_STATUS = new Set(['active', 'archived']);
const VALID_PLATFORMS = new Set(['x', 'jike', 'youtube', 'blog']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T.*)?$/;

function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeUrlKey(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return `${u.hostname.toLowerCase()}${u.pathname.replace(/\/+$/, '').toLowerCase()}`;
  } catch {
    return String(rawUrl || '').trim().toLowerCase();
  }
}

function normalizeIdentityKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]/g, '');
}

const CJK_PAIR_RE = /[\u4e00-\u9fa5]{2,}/;

const errors = [];
const warnings = [];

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

if (!Array.isArray(creators) || creators.length === 0) {
  errors.push('creators.json must be a non-empty array');
}
if (!Array.isArray(insights)) {
  errors.push('insights.json must be an array');
}
if (!Array.isArray(topics)) {
  errors.push('topics.json must be an array');
}
if (!Array.isArray(collections)) {
  errors.push('collections.json must be an array');
}
if (!Array.isArray(recentPosts)) {
  errors.push('recent-posts.json must be an array');
}

const topicIds = new Set();
for (const [idx, t] of topics.entries()) {
  const prefix = `topics[${idx}] (${t?.id || 'unknown'})`;
  if (!t.id || typeof t.id !== 'string') errors.push(`${prefix}: missing string id`);
  else if (topicIds.has(t.id)) errors.push(`${prefix}: duplicate id ${t.id}`);
  else topicIds.add(t.id);

  if (!t.title || !t.summary) errors.push(`${prefix}: title and summary are required`);
  if (!VALID_DOMAINS.has(t.domain)) errors.push(`${prefix}: invalid domain "${t.domain}"`);
  if (!Array.isArray(t.tags)) errors.push(`${prefix}: tags must be array`);
  if (!ISO_DATE_RE.test(t.createdAt || '')) {
    errors.push(`${prefix}: invalid createdAt "${t.createdAt}"`);
  }
}

const creatorIds = new Set();
const xHandles = new Set();
const jikeProfileUrls = new Set();
const youtubeUrls = new Set();
const blogUrls = new Set();
const githubUrls = new Set();

for (const [idx, c] of creators.entries()) {
  const prefix = `creators[${idx}] (${c?.id || 'unknown'})`;
  if (!c.id || typeof c.id !== 'string') errors.push(`${prefix}: missing string id`);
  else if (creatorIds.has(c.id)) errors.push(`${prefix}: duplicate id ${c.id}`);
  else creatorIds.add(c.id);

  if (!c.name || typeof c.name !== 'string') errors.push(`${prefix}: missing name`);
  if (!VALID_ENTITY_TYPES.has(c.entityType)) {
    errors.push(`${prefix}: invalid entityType "${c.entityType}"`);
  }
  if (!VALID_TIERS.has(c.tier)) errors.push(`${prefix}: invalid tier "${c.tier}"`);
  if (!VALID_STATUS.has(c.status)) errors.push(`${prefix}: invalid status "${c.status}"`);
  if (!c.bio || typeof c.bio !== 'string') errors.push(`${prefix}: missing bio`);
  if (!c.curatorNote || typeof c.curatorNote !== 'string') {
    errors.push(`${prefix}: missing curatorNote`);
  }
  if (!Array.isArray(c.domains) || c.domains.length === 0) {
    errors.push(`${prefix}: domains must be non-empty array`);
  } else {
    for (const d of c.domains) {
      if (!VALID_DOMAINS.has(d)) errors.push(`${prefix}: invalid domain "${d}"`);
    }
  }
  if (!Array.isArray(c.tags)) errors.push(`${prefix}: tags must be array`);

  const hasX = Boolean(c.platforms?.x);
  const hasJike = Boolean(c.platforms?.jike);
  const hasYoutube = Boolean(c.platforms?.youtube);
  const hasBlog = Boolean(c.platforms?.blog);
  if (!hasX && !hasJike && !hasYoutube && !hasBlog) {
    errors.push(`${prefix}: must define at least one platform (x, jike, youtube, or blog)`);
  }
  if (hasX) {
    const x = c.platforms.x;
    if (!x.handle || !isValidUrl(x.url)) {
      errors.push(`${prefix}: invalid platforms.x handle or url`);
    } else {
      const normalized = x.handle.replace(/^@/, '').toLowerCase();
      if (xHandles.has(normalized)) {
        errors.push(`${prefix}: duplicate X handle ${x.handle}`);
      }
      xHandles.add(normalized);
    }
  }
  if (hasJike) {
    const j = c.platforms.jike;
    if (!j.handle || !isValidUrl(j.url)) {
      errors.push(`${prefix}: invalid platforms.jike handle or url`);
    } else if (/web\.okjike\.com\/u\//i.test(j.url)) {
      const urlKey = normalizeUrlKey(j.url);
      if (jikeProfileUrls.has(urlKey)) {
        errors.push(`${prefix}: duplicate Jike profile url ${j.url}`);
      }
      jikeProfileUrls.add(urlKey);
    }
  }
  if (hasYoutube) {
    const yt = c.platforms.youtube;
    if (!yt.handle || !isValidUrl(yt.url)) {
      errors.push(`${prefix}: invalid platforms.youtube handle or url`);
    } else {
      const urlKey = normalizeUrlKey(yt.url);
      if (youtubeUrls.has(urlKey)) {
        errors.push(`${prefix}: duplicate YouTube url ${yt.url}`);
      }
      youtubeUrls.add(urlKey);
    }
  }
  if (hasBlog) {
    const b = c.platforms.blog;
    if (!b.handle || !isValidUrl(b.url)) {
      errors.push(`${prefix}: invalid platforms.blog handle or url`);
    } else {
      const urlKey = normalizeUrlKey(b.url);
      if (blogUrls.has(urlKey)) {
        errors.push(`${prefix}: duplicate Blog url ${b.url}`);
      }
      blogUrls.add(urlKey);
    }
  }
  if (c.github) {
    if (!isValidUrl(c.github)) {
      errors.push(`${prefix}: invalid github url "${c.github}"`);
    } else {
      const ghKey = normalizeUrlKey(c.github);
      if (githubUrls.has(ghKey)) {
        errors.push(`${prefix}: duplicate github url ${c.github}`);
      }
      githubUrls.add(ghKey);
    }
  }
  if (!ISO_DATE_RE.test(c.archivedAt || '')) {
    errors.push(`${prefix}: invalid archivedAt "${c.archivedAt}"`);
  }
  if (!ISO_DATE_RE.test(c.updatedAt || '')) {
    errors.push(`${prefix}: invalid updatedAt "${c.updatedAt}"`);
  }
  if (!Array.isArray(c.timeline) || c.timeline.length === 0) {
    errors.push(`${prefix}: timeline must be non-empty array`);
  }
}

const insightIds = new Set();
const insightUrls = new Set();

for (const [idx, ins] of insights.entries()) {
  const prefix = `insights[${idx}] (${ins?.id || 'unknown'})`;
  if (!ins.id || typeof ins.id !== 'string') errors.push(`${prefix}: missing id`);
  else if (insightIds.has(ins.id)) errors.push(`${prefix}: duplicate id ${ins.id}`);
  else insightIds.add(ins.id);

  if (!creatorIds.has(ins.creatorId)) {
    errors.push(`${prefix}: creatorId "${ins.creatorId}" not found in creators.json`);
  }
  if (ins.topicId && !topicIds.has(ins.topicId)) {
    errors.push(`${prefix}: topicId "${ins.topicId}" not found in topics.json`);
  }
  if (!VALID_PLATFORMS.has(ins.platform)) {
    errors.push(`${prefix}: invalid platform "${ins.platform}"`);
  }
  if (!ins.title || !ins.summary || !ins.whyItMatters) {
    errors.push(`${prefix}: title, summary and whyItMatters are required`);
  }
  if (ins.score !== 4 && ins.score !== 5) {
    errors.push(`${prefix}: score must be 4 or 5, got ${ins.score}`);
  }
  if (!VALID_DOMAINS.has(ins.domain)) {
    errors.push(`${prefix}: invalid domain "${ins.domain}"`);
  }
  if (!isValidUrl(ins.sourceUrl)) {
    errors.push(`${prefix}: invalid sourceUrl "${ins.sourceUrl}"`);
  } else if (insightUrls.has(ins.sourceUrl)) {
    errors.push(`${prefix}: duplicate sourceUrl "${ins.sourceUrl}"`);
  } else {
    insightUrls.add(ins.sourceUrl);
  }
  if (!ISO_DATE_RE.test(ins.publishedAt || '')) {
    errors.push(`${prefix}: invalid publishedAt "${ins.publishedAt}"`);
  }
  if (!ISO_DATE_RE.test(ins.curatedAt || '')) {
    errors.push(`${prefix}: invalid curatedAt "${ins.curatedAt}"`);
  }
}

const collectionIds = new Set();
for (const [idx, col] of collections.entries()) {
  const prefix = `collections[${idx}] (${col?.id || 'unknown'})`;
  if (!col.id || typeof col.id !== 'string') errors.push(`${prefix}: missing string id`);
  else if (collectionIds.has(col.id)) errors.push(`${prefix}: duplicate id ${col.id}`);
  else collectionIds.add(col.id);

  if (!col.title || !col.subtitle || !col.scenario) {
    errors.push(`${prefix}: title, subtitle and scenario are required`);
  }
  if (!Array.isArray(col.creatorIds) || col.creatorIds.length === 0) {
    errors.push(`${prefix}: creatorIds must be non-empty array`);
  } else {
    for (const cid of col.creatorIds) {
      if (!creatorIds.has(cid)) {
        errors.push(`${prefix}: creatorId "${cid}" not found in creators.json`);
      }
    }
  }
}

const recentPostUrls = new Set();
for (const [idx, rp] of recentPosts.entries()) {
  const prefix = `recentPosts[${idx}] (${rp?.id || 'unknown'})`;
  if (!rp.id || typeof rp.id !== 'string') errors.push(`${prefix}: missing id`);
  if (!creatorIds.has(rp.creatorId)) {
    errors.push(`${prefix}: creatorId "${rp.creatorId}" not found in creators.json`);
  }
  if (!VALID_PLATFORMS.has(rp.platform)) {
    errors.push(`${prefix}: invalid platform "${rp.platform}"`);
  }
  if (!rp.title || typeof rp.title !== 'string') {
    errors.push(`${prefix}: missing title`);
  }
  if (!isValidUrl(rp.url)) {
    errors.push(`${prefix}: invalid url "${rp.url}"`);
  } else if (recentPostUrls.has(rp.url)) {
    errors.push(`${prefix}: duplicate url "${rp.url}"`);
  } else {
    recentPostUrls.add(rp.url);
  }
  if (!ISO_DATE_RE.test(rp.publishedAt || '')) {
    errors.push(`${prefix}: invalid publishedAt "${rp.publishedAt}"`);
  }
}

// Similar-entity collision check (warn-only to flag potential split accounts / duplicates)
const creatorIdentityKeys = creators.map((c) => {
  const rawKeys = [
    c.name,
    ...(Array.isArray(c.aliases) ? c.aliases : []),
    c.platforms?.x?.handle,
    c.platforms?.jike?.handle,
    c.platforms?.youtube?.handle,
  ];
  const keys = Array.from(
    new Set(rawKeys.map(normalizeIdentityKey).filter((k) => k.length >= 2))
  );
  return { creator: c, keys };
});

for (let i = 0; i < creatorIdentityKeys.length; i++) {
  for (let j = i + 1; j < creatorIdentityKeys.length; j++) {
    const a = creatorIdentityKeys[i];
    const b = creatorIdentityKeys[j];
    if (a.creator.entityType !== b.creator.entityType) continue;

    let hitReason = null;
    for (const ka of a.keys) {
      for (const kb of b.keys) {
        if (ka === kb) {
          hitReason = `exact key "${ka}"`;
          break;
        }
        const shorter = ka.length <= kb.length ? ka : kb;
        const longer = ka.length <= kb.length ? kb : ka;
        if (
          a.creator.entityType === 'individual' &&
          CJK_PAIR_RE.test(shorter) &&
          longer.includes(shorter)
        ) {
          hitReason = `similar CJK name "${shorter}" in "${longer}"`;
          break;
        }
      }
      if (hitReason) break;
    }

    if (hitReason) {
      warnings.push(
        `potential duplicate/split account: ${a.creator.id} (${a.creator.name}) <-> ${b.creator.id} (${b.creator.name}) [${hitReason}]`
      );
    }
  }
}

if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn(`[validate-data] WARN (${warnings.length} similar-entity alert(s)):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

const multiPlatformCount = creators.filter(
  (c) => Object.keys(c.platforms || {}).length >= 2
).length;

console.log(
  `[validate-data] OK: ${creators.length} creators (${multiPlatformCount} multi-platform), ${insights.length} insights, ${topics.length} topics, ${collections.length} collections, ${recentPosts.length} recent posts validated cleanly.`
);
