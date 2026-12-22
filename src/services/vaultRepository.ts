import collectionsRaw from '../data/collections.json';
import creatorsRaw from '../data/creators.json';
import insightsRaw from '../data/insights.json';
import recentPostsRaw from '../data/recent-posts.json';
import topicsRaw from '../data/topics.json';
import {
  DOMAIN_META,
  type ActivityLevel,
  type CreatorDomain,
  type CreatorProfile,
  type CuratedCollection,
  type CuratedInsight,
  type CuratedTopic,
  type InsightFeedItem,
  type PlatformAccount,
  type PlatformFilter,
  type PlatformKey,
  type RecentPostIndex,
  type TopicHeatLevel,
} from '../types/vault';

export interface CreatorActivityInfo {
  level: ActivityLevel;
  label: string;
  lastActiveAt: string;
}

export interface TopicHeatInfo {
  heatScore: number;
  heatLevel: TopicHeatLevel;
  label: string;
}

export interface VaultStats {
  totalCreators: number;
  activeCreators: number;
  archivedCreators: number;
  individualCount: number;
  organizationCount: number;
  xCount: number;
  jikeCount: number;
  youtubeCount: number;
  blogCount: number;
  bothPlatformsCount: number;
  bothPlatformsRatio: number;
  maxFollowersLabel: string;
  totalInsights: number;
  recent24hInsights: number;
  recent7dInsights: number;
  activeTopics: number;
  domainCounts: Record<CreatorDomain, number>;
}

const REFERENCE_NOW_MS = new Date('2026-12-20T22:30:00+08:00').getTime();

export function getReferenceNowMs(): number {
  const realNow = Date.now();
  return Math.max(realNow, REFERENCE_NOW_MS);
}

export class VaultRepository {
  private readonly creators: CreatorProfile[];
  private readonly insights: CuratedInsight[];
  private readonly topics: CuratedTopic[];
  private readonly collections: CuratedCollection[];
  private readonly recentPosts: RecentPostIndex[];
  private readonly creatorMap: Map<string, CreatorProfile>;
  private readonly topicMap: Map<string, CuratedTopic>;
  private readonly collectionMap: Map<string, CuratedCollection>;
  private readonly insightsByCreator: Map<string, CuratedInsight[]>;
  private readonly insightsByTopic: Map<string, CuratedInsight[]>;
  private readonly recentPostsByCreator: Map<string, RecentPostIndex[]>;

  constructor(
    creators: CreatorProfile[] = creatorsRaw as CreatorProfile[],
    insights: CuratedInsight[] = insightsRaw as CuratedInsight[],
    topics: CuratedTopic[] = topicsRaw as CuratedTopic[],
    collections: CuratedCollection[] = collectionsRaw as CuratedCollection[],
    recentPosts: RecentPostIndex[] = recentPostsRaw as RecentPostIndex[]
  ) {
    this.creators = creators;
    this.insights = [...insights].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    this.topics = topics;
    this.collections = collections;
    this.recentPosts = [...recentPosts].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    this.creatorMap = new Map(this.creators.map((c) => [c.id, c]));
    this.topicMap = new Map(this.topics.map((t) => [t.id, t]));
    this.collectionMap = new Map(this.collections.map((col) => [col.id, col]));
    this.insightsByCreator = new Map();
    this.insightsByTopic = new Map();
    this.recentPostsByCreator = new Map();

    for (const ins of this.insights) {
      const list = this.insightsByCreator.get(ins.creatorId) ?? [];
      list.push(ins);
      this.insightsByCreator.set(ins.creatorId, list);

      if (ins.topicId) {
        const topicList = this.insightsByTopic.get(ins.topicId) ?? [];
        topicList.push(ins);
        this.insightsByTopic.set(ins.topicId, topicList);
      }
    }

    for (const post of this.recentPosts) {
      const list = this.recentPostsByCreator.get(post.creatorId) ?? [];
      list.push(post);
      this.recentPostsByCreator.set(post.creatorId, list);
    }
  }

  getAllCreators(): CreatorProfile[] {
    return this.creators;
  }

  getActiveCreators(): CreatorProfile[] {
    return this.creators.filter((c) => c.status === 'active');
  }

  getAllInsights(): CuratedInsight[] {
    return this.insights;
  }

  getAllTopics(): CuratedTopic[] {
    return this.topics;
  }

  getAllCollections(): CuratedCollection[] {
    return this.collections;
  }

  getCollectionById(id: string): CuratedCollection | undefined {
    return this.collectionMap.get(id);
  }

  getCreatorsByCollectionId(collectionId: string): CreatorProfile[] {
    const col = this.collectionMap.get(collectionId);
    if (!col) return [];
    return col.creatorIds
      .map((id) => this.creatorMap.get(id))
      .filter((c): c is CreatorProfile => Boolean(c));
  }

  getCollectionsForCreator(creatorId: string): CuratedCollection[] {
    return this.collections.filter((col) => col.creatorIds.includes(creatorId));
  }

  getSimilarCreators(creatorId: string, limit = 3): CreatorProfile[] {
    const target = this.creatorMap.get(creatorId);
    if (!target) return [];

    const targetDomains = new Set(target.domains);
    const targetTags = new Set(target.tags.map((t) => t.toLowerCase()));
    const targetPlatforms = new Set(Object.keys(target.platforms));

    const scored = this.getActiveCreators()
      .filter((c) => c.id !== creatorId)
      .map((candidate) => {
        let score = 0;
        for (const d of candidate.domains) {
          if (targetDomains.has(d)) score += 3;
        }
        for (const t of candidate.tags) {
          if (targetTags.has(t.toLowerCase())) score += 2;
        }
        if (candidate.entityType === target.entityType) score += 1;
        for (const p of Object.keys(candidate.platforms)) {
          if (targetPlatforms.has(p)) score += 0.5;
        }
        return { candidate, score };
      })
      .filter((item) => item.score >= 3)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return getMaxFollowers(b.candidate) - getMaxFollowers(a.candidate);
      });

    return scored.slice(0, limit).map((item) => item.candidate);
  }

  formatCollectionMarkdown(collection: CuratedCollection): string {
    const creators = this.getCreatorsByCollectionId(collection.id);
    const lines = [
      `# ${collection.title}`,
      '',
      `> ${collection.subtitle}`,
      `> 入选标准：${collection.curatorReason}`,
      '',
      `共收录 ${creators.length} 位 AI 信源（策展人：[molin](https://x.com/MrMervian)）：`,
      '',
    ];
    for (const [idx, c] of creators.entries()) {
      const links: string[] = [];
      if (c.platforms.x) links.push(`[X: ${c.platforms.x.handle}](${c.platforms.x.url})`);
      if (c.platforms.jike) links.push(`[即刻: ${c.platforms.jike.handle}](${c.platforms.jike.url})`);
      lines.push(`${idx + 1}. **${c.name}**（${links.join(' · ')}）-- ${c.curatorNote}`);
    }
    return lines.join('\n');
  }

  getTopicById(id: string): CuratedTopic | undefined {
    return this.topicMap.get(id);
  }

  getInsightsByTopicId(topicId: string): CuratedInsight[] {
    return this.insightsByTopic.get(topicId) ?? [];
  }

  groupInsightsIntoFeedItems(
    insights: CuratedInsight[],
    nowMs = getReferenceNowMs()
  ): InsightFeedItem[] {
    const byTopic = new Map<string, CuratedInsight[]>();
    const singles: CuratedInsight[] = [];

    for (const ins of insights) {
      if (ins.topicId && this.topicMap.has(ins.topicId)) {
        const list = byTopic.get(ins.topicId) ?? [];
        list.push(ins);
        byTopic.set(ins.topicId, list);
      } else {
        singles.push(ins);
      }
    }

    const items: InsightFeedItem[] = [];

    for (const [topicId, group] of byTopic.entries()) {
      const sorted = [...group].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      if (sorted.length >= 2) {
        const topic = this.topicMap.get(topicId)!;
        const maxScore = sorted.some((i) => i.score === 5) ? 5 : 4;
        const heat = this.computeTopicHeat(sorted, nowMs);
        items.push({
          kind: 'topic',
          id: topic.id,
          topic,
          insights: sorted,
          latestPublishedAt: sorted[0].publishedAt,
          maxScore,
          heatScore: heat.heatScore,
          heatLevel: heat.heatLevel,
        });
      } else {
        singles.push(sorted[0]);
      }
    }

    for (const ins of singles) {
      items.push({
        kind: 'single',
        id: ins.id,
        insight: ins,
        latestPublishedAt: ins.publishedAt,
      });
    }

    return items.sort(
      (a, b) =>
        new Date(b.latestPublishedAt).getTime() - new Date(a.latestPublishedAt).getTime()
    );
  }

  computeTopicHeat(insights: CuratedInsight[], nowMs = getReferenceNowMs()): TopicHeatInfo {
    const uniqueCreatorIds = [...new Set(insights.map((i) => i.creatorId))];
    const uniqueCount = uniqueCreatorIds.length;
    const hasOrg = uniqueCreatorIds.some(
      (id) => this.creatorMap.get(id)?.entityType === 'organization'
    );
    const fiveStarRatio =
      insights.length > 0
        ? insights.filter((i) => i.score === 5).length / insights.length
        : 0;
    const latestMs = Math.max(
      ...insights.map((i) => new Date(i.publishedAt).getTime()).filter((n) => !Number.isNaN(n))
    );
    const hoursAgo = Math.max(0, (nowMs - latestMs) / (3600 * 1000));
    const recencyScore = Math.max(0, 30 - hoursAgo * 0.4);
    const heatScore = Math.round(
      uniqueCount * 22 + fiveStarRatio * 18 + (hasOrg ? 10 : 0) + recencyScore
    );

    if (hoursAgo <= 48 && (uniqueCount >= 4 || (uniqueCount >= 3 && hasOrg))) {
      return { heatScore, heatLevel: 'boiling', label: '全网沸腾' };
    }
    if (hoursAgo <= 72 && uniqueCount >= 2) {
      return { heatScore, heatLevel: 'rising', label: '热议升温' };
    }
    return { heatScore, heatLevel: 'archived', label: '沉淀复盘' };
  }

  getCreatorActivity(
    creator: CreatorProfile,
    nowMs = getReferenceNowMs()
  ): CreatorActivityInfo {
    if (creator.status === 'archived') {
      return { level: 'quiet', label: '已停更', lastActiveAt: creator.updatedAt };
    }
    const latestInsight = this.getLatestInsightForCreator(creator.id);
    const latestRecent = this.getRecentPostsByCreatorId(creator.id, 1)[0];
    const candidates = [
      latestInsight?.publishedAt,
      latestRecent?.publishedAt,
      creator.lastActiveAt,
      creator.updatedAt,
    ].filter((v): v is string => Boolean(v));
    const latestDate = candidates.sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    )[0] ?? creator.updatedAt;
    const diffDays = Math.max(0, (nowMs - new Date(latestDate).getTime()) / (24 * 3600 * 1000));

    if ((latestInsight || latestRecent) && diffDays <= 7) {
      return { level: 'high', label: '高活跃', lastActiveAt: latestDate };
    }
    if (creator.lastActiveAt && diffDays <= 7) {
      return { level: 'high', label: '高活跃', lastActiveAt: latestDate };
    }
    if (diffDays <= 30) {
      return { level: 'steady', label: '稳定更新', lastActiveAt: latestDate };
    }
    return { level: 'quiet', label: '低频静默', lastActiveAt: latestDate };
  }

  getCreatorById(id: string): CreatorProfile | undefined {
    return this.creatorMap.get(id);
  }

  getInsightsByCreatorId(creatorId: string): CuratedInsight[] {
    return this.insightsByCreator.get(creatorId) ?? [];
  }

  getRecentPostsByCreatorId(creatorId: string, limit = 5): RecentPostIndex[] {
    return (this.recentPostsByCreator.get(creatorId) ?? []).slice(0, limit);
  }

  getLatestInsightForCreator(creatorId: string): CuratedInsight | undefined {
    return this.getInsightsByCreatorId(creatorId)[0];
  }

  hasRecentInsight(creatorId: string, hours = 48, nowMs = getReferenceNowMs()): boolean {
    const latest = this.getLatestInsightForCreator(creatorId);
    if (!latest) return false;
    const diff = nowMs - new Date(latest.publishedAt).getTime();
    return diff >= 0 && diff <= hours * 3600 * 1000;
  }

  getStats(nowMs = getReferenceNowMs()): VaultStats {
    const active = this.getActiveCreators();
    const archived = this.creators.filter((c) => c.status === 'archived');
    const xCount = active.filter((c) => Boolean(c.platforms.x)).length;
    const jikeCount = active.filter((c) => Boolean(c.platforms.jike)).length;
    const youtubeCount = active.filter((c) => Boolean(c.platforms.youtube)).length;
    const blogCount = active.filter((c) => Boolean(c.platforms.blog)).length;
    const bothPlatformsCount = active.filter(
      (c) =>
        [c.platforms.x, c.platforms.jike, c.platforms.youtube, c.platforms.blog].filter(Boolean)
          .length >= 2
    ).length;

    const domainCounts: Record<CreatorDomain, number> = {
      'llm-research': 0,
      'ai-coding': 0,
      'indie-product': 0,
      'ai-media': 0,
      'tools-agent': 0,
      'ai-business': 0,
    };

    for (const c of active) {
      for (const d of c.domains) {
        domainCounts[d] += 1;
      }
    }

    const recent24hInsights = this.insights.filter((ins) => {
      const diff = nowMs - new Date(ins.publishedAt).getTime();
      return diff >= 0 && diff <= 24 * 3600 * 1000;
    }).length;

    const recent7dInsights = this.insights.filter((ins) => {
      const diff = nowMs - new Date(ins.publishedAt).getTime();
      return diff >= 0 && diff <= 7 * 24 * 3600 * 1000;
    }).length;

    const activeTopics = this.topics.filter(
      (t) => (this.insightsByTopic.get(t.id)?.length ?? 0) >= 2
    ).length;

    const maxFollowers = active.reduce((max, c) => Math.max(max, getMaxFollowers(c)), 0);
    const maxFollowersLabel =
      maxFollowers >= 1_000_000
        ? `${(maxFollowers / 1_000_000).toFixed(1)}M`
        : maxFollowers >= 10_000
          ? `${(maxFollowers / 10_000).toFixed(1)}万`
          : String(maxFollowers);

    return {
      totalCreators: this.creators.length,
      activeCreators: active.length,
      archivedCreators: archived.length,
      individualCount: active.filter((c) => c.entityType === 'individual').length,
      organizationCount: active.filter((c) => c.entityType === 'organization').length,
      xCount,
      jikeCount,
      youtubeCount,
      blogCount,
      bothPlatformsCount,
      bothPlatformsRatio:
        active.length > 0 ? Math.round((bothPlatformsCount / active.length) * 100) : 0,
      maxFollowersLabel,
      totalInsights: this.insights.length,
      recent24hInsights,
      recent7dInsights,
      activeTopics,
      domainCounts,
    };
  }

  pickRandomActiveCreator(excludeId?: string): CreatorProfile {
    const pool = this.getActiveCreators().filter((c) => c.id !== excludeId);
    const source = pool.length > 0 ? pool : this.creators;
    return source[Math.floor(Math.random() * source.length)];
  }

  formatCreatorMarkdown(creator: CreatorProfile): string {
    const insights = this.getInsightsByCreatorId(creator.id);
    const domains = creator.domains.map((d) => DOMAIN_META[d].label).join(' / ');
    const entityLabel = creator.entityType === 'organization' ? '官方机构' : '个人博主';
    const lines = [
      `# ${creator.name} (${creator.id})`,
      '',
      `- **主体类型**：${entityLabel}`,
      `- **领域方向**：${domains}`,
      `- **策展推荐**：${creator.curatorNote}`,
      `- **个人简介**：${creator.bio}`,
    ];

    if (creator.platforms.x) {
      lines.push(
        `- **X (Twitter)**：[${creator.platforms.x.handle}](${creator.platforms.x.url})${
          creator.platforms.x.followersLabel ? `（${creator.platforms.x.followersLabel}）` : ''
        }`
      );
    }
    if (creator.platforms.jike) {
      lines.push(
        `- **即刻**：[${creator.platforms.jike.handle}](${creator.platforms.jike.url})${
          creator.platforms.jike.followersLabel ? `（${creator.platforms.jike.followersLabel}）` : ''
        }`
      );
    }

    if (insights.length > 0) {
      lines.push('', '## 已收录高价值动态', '');
      for (const ins of insights) {
        lines.push(`- **[${ins.score}分] ${ins.title}**（${ins.publishedAt.slice(0, 10)}）`);
        lines.push(`  - 摘要：${ins.summary}`);
        lines.push(`  - 原文：${ins.sourceUrl}`);
      }
    }

    return lines.join('\n');
  }
}

export function getMaxFollowers(creator: CreatorProfile): number {
  return Math.max(
    creator.platforms.x?.followers ?? 0,
    creator.platforms.jike?.followers ?? 0,
    creator.platforms.youtube?.followers ?? 0,
    creator.platforms.blog?.followers ?? 0
  );
}

const PLATFORM_FALLBACK_ORDER: PlatformKey[] = ['x', 'youtube', 'blog', 'jike'];

const PLATFORM_DISPLAY_LABELS: Record<PlatformKey, string> = {
  x: '推特 (X)',
  jike: '即刻',
  youtube: 'YouTube',
  blog: '博客/官网',
};

export interface CreatorPlatformEntry {
  platform: PlatformKey;
  label: string;
  account: PlatformAccount;
}

export function getFollowersForPlatform(
  creator: CreatorProfile,
  platform: PlatformFilter = 'all'
): number {
  if (platform !== 'all') {
    return creator.platforms[platform]?.followers ?? 0;
  }
  return getMaxFollowers(creator);
}

export function getCreatorPlatformEntries(creator: CreatorProfile): CreatorPlatformEntry[] {
  const order: PlatformKey[] = ['x', 'jike', 'youtube', 'blog'];
  const entries: CreatorPlatformEntry[] = [];
  for (const key of order) {
    const account = creator.platforms[key];
    if (account) {
      entries.push({
        platform: key,
        label: PLATFORM_DISPLAY_LABELS[key],
        account,
      });
    }
  }
  return entries;
}

export function resolvePrimaryPlatform(
  creator: CreatorProfile,
  preferredPlatform: PlatformFilter = 'all'
): CreatorPlatformEntry | null {
  if (preferredPlatform !== 'all') {
    const exact = creator.platforms[preferredPlatform];
    if (exact) {
      return {
        platform: preferredPlatform,
        label: PLATFORM_DISPLAY_LABELS[preferredPlatform],
        account: exact,
      };
    }
  }

  let best: CreatorPlatformEntry | null = null;
  let bestFollowers = -1;

  for (const key of PLATFORM_FALLBACK_ORDER) {
    const account = creator.platforms[key];
    if (!account) continue;
    const count = account.followers ?? 0;
    if (!best || count > bestFollowers) {
      best = {
        platform: key,
        label: PLATFORM_DISPLAY_LABELS[key],
        account,
      };
      bestFollowers = count;
    }
  }

  return best;
}

export function formatRelativeTime(isoDate: string, nowMs = getReferenceNowMs()): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return isoDate;
  const diffMs = Math.max(0, nowMs - ts);
  const diffHours = Math.floor(diffMs / (3600 * 1000));
  if (diffHours < 1) return '刚刚';
  if (diffHours < 24) return `${diffHours} 小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays} 天前`;
  return isoDate.slice(0, 10);
}

export function getDaysArchived(archivedAt: string, nowMs = getReferenceNowMs()): number {
  const ts = new Date(archivedAt).getTime();
  if (Number.isNaN(ts)) return 1;
  return Math.max(1, Math.floor((nowMs - ts) / (24 * 3600 * 1000)));
}

export const defaultRepository = new VaultRepository();
