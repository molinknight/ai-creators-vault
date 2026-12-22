import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const creatorsPath = path.join(rootDir, 'src/data/creators.json');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const inputFile = args.find((a) => !a.startsWith('--'));

if (!inputFile) {
  console.error('Usage: node scripts/import-creators.mjs [--dry-run] <path-to-csv-or-json>');
  process.exit(1);
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });
    return row;
  });
}

function toCreatorRecord(row, nextId) {
  const today = new Date().toISOString().slice(0, 10);
  const slashDate = today.replace(/-/g, '/');
  const platforms = {};
  if (row.x_handle && row.x_url) {
    platforms.x = {
      handle: row.x_handle.startsWith('@') ? row.x_handle : `@${row.x_handle}`,
      url: row.x_url,
      followersLabel: row.x_followers_label || undefined,
      verified: row.x_verified === 'true',
    };
  }
  if (row.jike_handle && row.jike_url) {
    platforms.jike = {
      handle: row.jike_handle,
      url: row.jike_url,
      followersLabel: row.jike_followers_label || undefined,
    };
  }
  return {
    id: row.id || nextId,
    name: row.name,
    aliases: row.aliases ? row.aliases.split('|').map((s) => s.trim()).filter(Boolean) : [],
    entityType: row.entityType === 'organization' ? 'organization' : 'individual',
    bio: row.bio || '暂无个人简介',
    curatorNote: row.curatorNote || '精选 AI 信源创作者',
    domains: row.domains
      ? row.domains.split('|').map((s) => s.trim()).filter(Boolean)
      : ['ai-media'],
    tags: row.tags ? row.tags.split('|').map((s) => s.trim()).filter(Boolean) : [],
    tier: row.tier === 'top' ? 'top' : 'featured',
    status: row.status === 'archived' ? 'archived' : 'active',
    platforms,
    archivedAt: row.archivedAt || today,
    updatedAt: today,
    timeline: [
      {
        date: slashDate,
        field: '首次归档收录',
        newValue: `通过批量导入工具归档（${Object.keys(platforms).join(' + ').toUpperCase()}）`,
      },
    ],
  };
}

const raw = fs.readFileSync(path.resolve(inputFile), 'utf-8');
const incoming = inputFile.endsWith('.json')
  ? JSON.parse(raw)
  : parseCsv(raw);

const existing = JSON.parse(fs.readFileSync(creatorsPath, 'utf-8'));
const byId = new Map(existing.map((c) => [c.id, c]));
const byX = new Map(
  existing
    .filter((c) => c.platforms?.x?.handle)
    .map((c) => [c.platforms.x.handle.toLowerCase(), c])
);

let added = 0;
let updated = 0;
let seq = existing.length + 1;
const today = new Date().toISOString().slice(0, 10);
const slashDate = today.replace(/-/g, '/');

for (const row of incoming) {
  const candidate = row.platforms ? row : toCreatorRecord(row, `AI-${String(seq).padStart(3, '0')}`);
  const match =
    byId.get(candidate.id) ||
    (candidate.platforms?.x?.handle &&
      byX.get(candidate.platforms.x.handle.toLowerCase()));

  if (match) {
    let changed = false;
    if (candidate.bio && candidate.bio !== match.bio) {
      match.timeline.unshift({
        date: slashDate,
        field: '个人简介 (Bio) 修改',
        oldValue: match.bio,
        newValue: candidate.bio,
      });
      match.bio = candidate.bio;
      changed = true;
    }
    if (candidate.platforms?.jike && !match.platforms?.jike) {
      match.platforms.jike = candidate.platforms.jike;
      match.timeline.unshift({
        date: slashDate,
        field: '新增即刻信源',
        newValue: candidate.platforms.jike.handle,
      });
      changed = true;
    }
    if (changed) {
      match.updatedAt = today;
      updated++;
    }
  } else {
    existing.push(candidate);
    byId.set(candidate.id, candidate);
    if (candidate.platforms?.x?.handle) {
      byX.set(candidate.platforms.x.handle.toLowerCase(), candidate);
    }
    seq++;
    added++;
  }
}

console.log(
  `[import-creators] ${dryRun ? '(DRY RUN) ' : ''}Processed ${incoming.length} rows: +${added} added, ~${updated} updated.`
);

if (!dryRun && (added > 0 || updated > 0)) {
  fs.writeFileSync(creatorsPath, `${JSON.stringify(existing, null, 2)}\n`, 'utf-8');
  console.log(`[import-creators] Wrote updated src/data/creators.json (total ${existing.length}).`);
}
