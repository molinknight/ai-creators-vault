import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const creatorsPath = path.join(rootDir, 'src/data/creators.json');

const force = process.argv.includes('--force');

function formatFollowers(n) {
  if (!Number.isFinite(n) || n <= 0) return undefined;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}万`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchXProfile(handle) {
  const clean = handle.replace(/^@/, '');
  const res = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(clean)}`, {
    headers: { 'User-Agent': 'ai-creators-vault-sync/1.1' },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.code !== 200 || !data?.user) return null;
  return data.user;
}

const creators = JSON.parse(fs.readFileSync(creatorsPath, 'utf-8'));
const today = new Date().toISOString().slice(0, 10);

const targets = creators.filter((c) => {
  if (!c.platforms?.x?.handle) return false;
  if (force) return true;
  return !c.avatar || !c.platforms.x.followers;
});

let updatedAvatars = 0;
let updatedBanners = 0;
let fetchedCount = 0;

const CONCURRENCY = 2;

for (let i = 0; i < targets.length; i += CONCURRENCY) {
  const batch = targets.slice(i, i + CONCURRENCY);
  await Promise.all(
    batch.map(async (creator) => {
      try {
        const user = await fetchXProfile(creator.platforms.x.handle);
        if (!user) return;
        fetchedCount++;

        if (user.avatar_url) {
          creator.avatar = user.avatar_url.replace('_normal.', '_400x400.');
          updatedAvatars++;
        }

        if (user.banner_url) {
          const cleanBanner = user.banner_url.replace(/\/$/, '');
          creator.banner = `${cleanBanner}/600x200`;
          updatedBanners++;
        }

        if (typeof user.followers === 'number' && user.followers > 0) {
          creator.platforms.x.followers = user.followers;
          creator.platforms.x.followersLabel = formatFollowers(user.followers);
          if (creator.entityType === 'individual') {
            const maxF = Math.max(user.followers, creator.platforms.jike?.followers ?? 0);
            if (maxF >= 100_000) creator.tier = 'top';
            else if (maxF >= 30_000) creator.tier = 'featured';
            else if (maxF >= 10_000) creator.tier = 'rising';
            else creator.tier = 'grassroots';
          }
        }

        if (typeof user.verification?.verified === 'boolean') {
          creator.platforms.x.verified = user.verification.verified;
        }

        creator.updatedAt = today;
      } catch (err) {
        console.warn(`[sync-x] Failed for ${creator.platforms.x.handle}: ${err.message}`);
      }
    })
  );
  if (i + CONCURRENCY < targets.length) await sleep(220);
}

fs.writeFileSync(creatorsPath, `${JSON.stringify(creators, null, 2)}\n`, 'utf-8');
console.log(
  `[sync-x] Incremental sync (${targets.length} targets): fetched ${fetchedCount}, +${updatedAvatars} avatars, +${updatedBanners} banners.`
);
