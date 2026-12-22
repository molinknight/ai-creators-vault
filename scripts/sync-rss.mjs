import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 合规 RSS 纯索引拉取脚本：
 * - 严守「只索引标题 + 发布时间 + 原链接」红线，绝不存储正文全文或多媒体资源
 * - 默认拉取 creators.json 中全部已配置的免费官方 RSS（YouTube / 博客 / AI News）
 * - 可选参数 --include-x --x-limit=20 按礼貌限速分批拉取头部 X 博主的 FxTwitter RSS
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const creatorsPath = path.join(rootDir, 'src/data/creators.json');
const recentPostsPath = path.join(rootDir, 'src/data/recent-posts.json');

const args = process.argv.slice(2);
const includeX = args.includes('--include-x');
const xLimitArg = args.find((a) => a.startsWith('--x-limit='));
const xLimit = xLimitArg ? Math.max(1, Number(xLimitArg.split('=')[1]) || 15) : 15;
const MAX_PER_CREATOR = 5;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : '';
}

function extractAtomLink(block) {
  const altMatch = block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["'][^>]*\/?>/i)
    || block.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']alternate["'][^>]*\/?>/i);
  if (altMatch) return decodeXmlEntities(altMatch[1]);
  const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return decodeXmlEntities(hrefMatch[1]);
  return extractTag(block, 'link');
}

function toIsoDate(raw) {
  if (!raw) return null;
  const ts = Date.parse(raw);
  if (Number.isNaN(ts)) return null;
  return new Date(ts).toISOString();
}

function parseFeedItems(xml) {
  const items = [];
  const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
  const blockRe = isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi;

  for (const match of xml.matchAll(blockRe)) {
    const block = match[0];
    const title = extractTag(block, 'title').slice(0, 140);
    const url = isAtom ? extractAtomLink(block) : extractTag(block, 'link') || extractAtomLink(block);
    const rawDate =
      extractTag(block, 'published') ||
      extractTag(block, 'pubDate') ||
      extractTag(block, 'dc:date') ||
      extractTag(block, 'updated');
    const publishedAt = toIsoDate(rawDate);

    if (!title || !url || !publishedAt) continue;
    if (!/^https?:\/\//i.test(url)) continue;

    items.push({ title, url, publishedAt });
  }

  return items
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, MAX_PER_CREATOR);
}

async function fetchXml(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AI-Creators-Vault-RSS-Indexer/1.0 (+https://ai-creators-vault.pages.dev)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.1',
      },
    });
    if (!res.ok) {
      return { ok: false, status: res.status, text: '' };
    }
    const text = await res.text();
    return { ok: true, status: res.status, text };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || String(err), text: '' };
  } finally {
    clearTimeout(timer);
  }
}

function makePostId(creatorId, platform, url) {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash * 31 + url.charCodeAt(i)) >>> 0;
  }
  return `RP-${creatorId}-${platform}-${hash.toString(36)}`;
}

async function main() {
  const creators = JSON.parse(fs.readFileSync(creatorsPath, 'utf-8'));
  const existing = fs.existsSync(recentPostsPath)
    ? JSON.parse(fs.readFileSync(recentPostsPath, 'utf-8'))
    : [];

  const targets = [];
  for (const c of creators) {
    if (c.status !== 'active') continue;
    for (const plat of ['youtube', 'blog']) {
      const rssUrl = c.platforms?.[plat]?.rssUrl;
      if (rssUrl) {
        targets.push({ creator: c, platform: plat, rssUrl, delayMs: 300 });
      }
    }
  }

  if (includeX) {
    const xCandidates = creators
      .filter((c) => c.status === 'active' && c.platforms?.x?.handle && c.tier === 'top')
      .slice(0, xLimit);
    for (const c of xCandidates) {
      const cleanHandle = c.platforms.x.handle.replace(/^@/, '');
      targets.push({
        creator: c,
        platform: 'x',
        rssUrl: `https://fxtwitter.com/${encodeURIComponent(cleanHandle)}/feed.xml?count=5`,
        delayMs: 900,
      });
    }
  }

  console.log(`[sync:rss] Starting polite sync for ${targets.length} feed(s)...`);

  const byUrl = new Map();
  for (const item of existing) {
    if (item?.url) byUrl.set(item.url, item);
  }

  let okCount = 0;
  let failCount = 0;
  let fetchedItems = 0;
  let xRateLimited = false;
  let creatorsUpdated = 0;

  for (const t of targets) {
    if (t.platform === 'x' && xRateLimited) continue;

    const res = await fetchXml(t.rssUrl);
    if (!res.ok) {
      failCount += 1;
      console.warn(
        `  [skip] ${t.creator.id} (${t.creator.name} · ${t.platform}): HTTP ${res.status} ${res.error || ''}`.trim()
      );
      if (t.platform === 'x' && res.status === 429) {
        xRateLimited = true;
        console.warn('  [sync:rss] FxTwitter rate-limit (429) reached; pausing remaining X feeds politely.');
      }
    } else {
      const parsed = parseFeedItems(res.text);
      okCount += 1;
      fetchedItems += parsed.length;
      for (const entry of parsed) {
        const post = {
          id: makePostId(t.creator.id, t.platform, entry.url),
          creatorId: t.creator.id,
          platform: t.platform,
          title: entry.title,
          url: entry.url,
          publishedAt: entry.publishedAt,
        };
        byUrl.set(post.url, post);
      }

      if (parsed[0]?.publishedAt) {
        const latestDay = parsed[0].publishedAt.slice(0, 10);
        if (!t.creator.lastActiveAt || latestDay > t.creator.lastActiveAt) {
          t.creator.lastActiveAt = latestDay;
          creatorsUpdated += 1;
        }
      }
      console.log(`  [ok] ${t.creator.id} (${t.creator.name} · ${t.platform}): ${parsed.length} items`);
    }

    await sleep(t.delayMs);
  }

  // Keep at most MAX_PER_CREATOR latest posts per creator
  const grouped = new Map();
  for (const post of byUrl.values()) {
    const arr = grouped.get(post.creatorId) ?? [];
    arr.push(post);
    grouped.set(post.creatorId, arr);
  }

  const finalPosts = [];
  for (const arr of grouped.values()) {
    arr.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    finalPosts.push(...arr.slice(0, MAX_PER_CREATOR));
  }
  finalPosts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  fs.writeFileSync(recentPostsPath, `${JSON.stringify(finalPosts, null, 2)}\n`, 'utf-8');
  if (creatorsUpdated > 0) {
    fs.writeFileSync(creatorsPath, `${JSON.stringify(creators, null, 2)}\n`, 'utf-8');
  }

  console.log(
    `[sync:rss] Done: ${okCount}/${targets.length} feeds succeeded (${failCount} skipped), ${fetchedItems} fresh items, ${finalPosts.length} total indexed posts, ${creatorsUpdated} creator lastActiveAt updated.`
  );
}

main().catch((err) => {
  console.error('[sync:rss] Fatal error:', err);
  process.exit(1);
});
