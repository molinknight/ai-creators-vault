import { describe, expect, it } from 'vitest';
import { filterCreators, filterInsights } from '../../hooks/useVaultFilter';
import {
  getFollowersForPlatform,
  resolvePrimaryPlatform,
  VaultRepository,
} from '../vaultRepository';
import type { CreatorProfile } from '../../types/vault';

describe('VaultRepository & Filter Engine', () => {
  const repo = new VaultRepository();

  it('computes accurate aggregate stats across individuals, organizations, and platforms', () => {
    const stats = repo.getStats();
    expect(stats.totalCreators).toBeGreaterThanOrEqual(30);
    expect(stats.activeCreators + stats.archivedCreators).toBe(stats.totalCreators);
    expect(stats.individualCount).toBeGreaterThan(stats.organizationCount);
    expect(stats.organizationCount).toBeGreaterThanOrEqual(5);
    expect(stats.bothPlatformsCount).toBeGreaterThan(0);
    expect(stats.totalInsights).toBeGreaterThanOrEqual(12);
  });

  it('links insights back to valid creators bidirectionally', () => {
    const insights = repo.getAllInsights();
    for (const ins of insights) {
      const creator = repo.getCreatorById(ins.creatorId);
      expect(creator).toBeDefined();
      const creatorInsights = repo.getInsightsByCreatorId(ins.creatorId);
      expect(creatorInsights.some((item) => item.id === ins.id)).toBe(true);
    }
  });

  it('filters by entityType (individual vs organization) and platform', () => {
    const base = {
      query: '',
      platform: 'all' as const,
      entityType: 'organization' as const,
      tier: 'all' as const,
      domain: 'all' as const,
      sortBy: 'followers-desc' as const,
      minScore: 0 as const,
    };

    const orgs = filterCreators(repo, base);
    expect(orgs.length).toBeGreaterThanOrEqual(5);
    expect(orgs.every((c) => c.entityType === 'organization')).toBe(true);

    const featuredIndividuals = filterCreators(repo, {
      ...base,
      entityType: 'individual',
      tier: 'featured',
    });
    expect(featuredIndividuals.length).toBeGreaterThan(0);
    expect(
      featuredIndividuals.every((c) => c.entityType === 'individual' && c.tier === 'featured')
    ).toBe(true);

    const jikeCreators = filterCreators(repo, {
      ...base,
      entityType: 'individual',
      platform: 'jike',
    });
    expect(jikeCreators.length).toBeGreaterThan(0);
    expect(jikeCreators.every((c) => Boolean(c.platforms.jike))).toBe(true);
  });

  it('filters archived creators only when domain is archived', () => {
    const archived = filterCreators(repo, {
      query: '',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'archived',
      sortBy: 'name-asc',
      minScore: 0,
    });
    expect(archived.length).toBeGreaterThan(0);
    expect(archived.every((c) => c.status === 'archived')).toBe(true);
  });

  it('searches across creator handles, names, tags, and linked insight titles', () => {
    const found = filterCreators(repo, {
      query: 'karpathy',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'latest-insight',
      minScore: 0,
    });
    expect(found.map((c) => c.id)).toContain('AI-001');

    const empty = filterCreators(repo, {
      query: 'non-existent-keyword-xyz-999',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'latest-insight',
      minScore: 0,
    });
    expect(empty).toHaveLength(0);
  });

  it('filters high-value insights by minimum score and platform', () => {
    const topOnly = filterInsights(repo, {
      query: '',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'latest-insight',
      minScore: 5,
    });
    expect(topOnly.length).toBeGreaterThan(0);
    expect(topOnly.every((i) => i.score === 5)).toBe(true);

    const jikeInsights = filterInsights(repo, {
      query: '',
      platform: 'jike',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'latest-insight',
      minScore: 0,
    });
    expect(jikeInsights.length).toBeGreaterThan(0);
    expect(jikeInsights.every((i) => i.platform === 'jike')).toBe(true);
  });

  it('exports creator profile with linked insights to Markdown', () => {
    const karpathy = repo.getCreatorById('AI-001');
    expect(karpathy).toBeDefined();
    const md = repo.formatCreatorMarkdown(karpathy!);
    expect(md).toContain('# Andrej Karpathy (AI-001)');
    expect(md).toContain('## 已收录高价值动态');
    expect(md).toContain('https://x.com/karpathy');
  });

  it('clusters multiple insights sharing a topicId into topic feed items and preserves single items', () => {
    const topics = repo.getAllTopics();
    expect(topics.length).toBeGreaterThanOrEqual(2);

    const allInsights = repo.getAllInsights();
    for (const ins of allInsights) {
      if (ins.topicId) {
        expect(repo.getTopicById(ins.topicId)).toBeDefined();
      }
    }

    const grouped = repo.groupInsightsIntoFeedItems(allInsights);
    const topicItems = grouped.filter((item) => item.kind === 'topic');
    const singleItems = grouped.filter((item) => item.kind === 'single');

    expect(topicItems.length).toBeGreaterThanOrEqual(2);
    expect(singleItems.length).toBeGreaterThanOrEqual(10);
    for (const item of topicItems) {
      if (item.kind === 'topic') {
        expect(item.insights.length).toBeGreaterThanOrEqual(2);
      }
    }

    // When only 1 insight remains for a topic (e.g. after filtering), it stays a single card
    const firstTopicInsight = allInsights.find((i) => Boolean(i.topicId))!;
    const singleFiltered = repo.groupInsightsIntoFeedItems([firstTopicInsight]);
    expect(singleFiltered).toHaveLength(1);
    expect(singleFiltered[0].kind).toBe('single');
  });

  it('matches insights when searching by topic title or summary', () => {
    const matched = filterInsights(repo, {
      query: 'Context Engineering',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'latest-insight',
      minScore: 0,
    });
    expect(matched.length).toBeGreaterThanOrEqual(3);
    expect(matched.every((ins) => ins.topicId === 'TOPIC-202612-001')).toBe(true);
  });

  it('resolves curated collections to valid creators and formats Markdown export', () => {
    const collections = repo.getAllCollections();
    expect(collections.length).toBeGreaterThanOrEqual(5);
    for (const col of collections) {
      const creators = repo.getCreatorsByCollectionId(col.id);
      expect(creators.length).toBe(col.creatorIds.length);
    }
    const md = repo.formatCollectionMarkdown(collections[0]);
    expect(md).toContain(`# ${collections[0].title}`);
    expect(md).toContain('策展人：[molin](https://x.com/MrMervian)');
  });

  it('supports YouTube and Blog platform filtering, topic heat calculation, and creator activity levels', () => {
    const base = {
      query: '',
      entityType: 'all' as const,
      tier: 'all' as const,
      domain: 'all' as const,
      sortBy: 'latest-insight' as const,
      minScore: 0 as const,
    };

    const ytCreators = filterCreators(repo, { ...base, platform: 'youtube' });
    expect(ytCreators.length).toBeGreaterThanOrEqual(6);
    expect(ytCreators.every((c) => Boolean(c.platforms.youtube?.rssUrl))).toBe(true);

    const blogCreators = filterCreators(repo, { ...base, platform: 'blog' });
    expect(blogCreators.length).toBeGreaterThanOrEqual(6);
    expect(blogCreators.every((c) => Boolean(c.platforms.blog?.url))).toBe(true);

    const grouped = repo.groupInsightsIntoFeedItems(repo.getAllInsights());
    const boilingTopic = grouped.find(
      (item) => item.kind === 'topic' && item.id === 'TOPIC-202612-001'
    );
    expect(boilingTopic).toBeDefined();
    if (boilingTopic && boilingTopic.kind === 'topic') {
      expect(boilingTopic.heatLevel).toBe('boiling');
      expect(boilingTopic.heatScore).toBeGreaterThan(80);
    }

    const karpathy = repo.getCreatorById('AI-001')!;
    const activity = repo.getCreatorActivity(karpathy);
    expect(activity.level).toBe('high');
    expect(activity.label).toBe('高活跃');
  });

  it('resolves primary platform by highest followers in all-view and by active platform when filtered', () => {
    const multiCreator: CreatorProfile = {
      id: 'TEST-MULTI',
      name: '跨平台博主',
      aliases: ['CrossCreator'],
      entityType: 'individual',
      bio: '测试多平台主阵地判定',
      curatorNote: '测试',
      domains: ['ai-coding'],
      tags: ['test'],
      tier: 'top',
      status: 'active',
      platforms: {
        x: { handle: '@small_x', url: 'https://x.com/small_x', followers: 5000, followersLabel: '5,000' },
        youtube: { handle: '@big_yt', url: 'https://youtube.com/@big_yt', followers: 500000, followersLabel: '50万' },
        jike: { handle: '即刻大号', url: 'https://web.okjike.com/u/test', followers: 40000, followersLabel: '4万' },
      },
      archivedAt: '2026-12-01',
      updatedAt: '2026-12-20',
      timeline: [{ date: '2026/12/01', field: '归档', newValue: '测试' }],
    };

    expect(resolvePrimaryPlatform(multiCreator, 'all')?.platform).toBe('youtube');
    expect(resolvePrimaryPlatform(multiCreator, 'x')?.platform).toBe('x');
    expect(resolvePrimaryPlatform(multiCreator, 'jike')?.platform).toBe('jike');

    expect(getFollowersForPlatform(multiCreator, 'all')).toBe(500000);
    expect(getFollowersForPlatform(multiCreator, 'x')).toBe(5000);
    expect(getFollowersForPlatform(multiCreator, 'jike')).toBe(40000);
  });

  it('sorts creators by selected platform followers when a single platform filter is active', () => {
    const c1: CreatorProfile = {
      id: 'T-1',
      name: 'X大号即刻小号',
      entityType: 'individual',
      bio: 'bio',
      curatorNote: 'note',
      domains: ['ai-coding'],
      tags: [],
      tier: 'top',
      status: 'active',
      platforms: {
        x: { handle: '@x_big', url: 'https://x.com/x_big', followers: 200000, followersLabel: '20万' },
        jike: { handle: 'jike_small', url: 'https://web.okjike.com/u/1', followers: 800, followersLabel: '800' },
      },
      archivedAt: '2026-12-01',
      updatedAt: '2026-12-20',
      timeline: [{ date: '2026/12/01', field: '归档', newValue: 't' }],
    };
    const c2: CreatorProfile = {
      id: 'T-2',
      name: '纯即刻大V',
      entityType: 'individual',
      bio: 'bio',
      curatorNote: 'note',
      domains: ['ai-coding'],
      tags: [],
      tier: 'featured',
      status: 'active',
      platforms: {
        jike: { handle: 'jike_big', url: 'https://web.okjike.com/u/2', followers: 60000, followersLabel: '6万' },
      },
      archivedAt: '2026-12-01',
      updatedAt: '2026-12-20',
      timeline: [{ date: '2026/12/01', field: '归档', newValue: 't' }],
    };

    const customRepo = new VaultRepository([c1, c2], [], [], []);

    const allRanked = filterCreators(customRepo, {
      query: '',
      platform: 'all',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'followers-desc',
      minScore: 0,
    });
    expect(allRanked.map((c) => c.id)).toEqual(['T-1', 'T-2']);

    const jikeRanked = filterCreators(customRepo, {
      query: '',
      platform: 'jike',
      entityType: 'all',
      tier: 'all',
      domain: 'all',
      sortBy: 'followers-desc',
      minScore: 0,
    });
    expect(jikeRanked.map((c) => c.id)).toEqual(['T-2', 'T-1']);
  });

  it('resolves reverse collection memberships and top similar creators for drawer discovery', () => {
    const baoyuCollections = repo.getCollectionsForCreator('AI-002');
    expect(baoyuCollections.length).toBeGreaterThanOrEqual(1);
    expect(baoyuCollections.every((col) => col.creatorIds.includes('AI-002'))).toBe(true);

    const similar = repo.getSimilarCreators('AI-002', 3);
    expect(similar).toHaveLength(3);
    expect(similar.every((c) => c.id !== 'AI-002' && c.status === 'active')).toBe(true);
  });

  it('indexes recent posts per creator and factors latest recent post into activity level', () => {
    const quietCreator: CreatorProfile = {
      id: 'T-RSS',
      name: 'RSS测试信源',
      entityType: 'organization',
      bio: 'bio',
      curatorNote: 'note',
      domains: ['llm-research'],
      tags: [],
      tier: 'top',
      status: 'active',
      platforms: {
        blog: { handle: 'example.ai', url: 'https://example.ai', rssUrl: 'https://example.ai/rss.xml' },
      },
      archivedAt: '2026-01-01',
      updatedAt: '2026-01-01',
      timeline: [{ date: '2026/01/01', field: '归档', newValue: 't' }],
    };

    const nowIso = new Date().toISOString();
    const customRepo = new VaultRepository(
      [quietCreator],
      [],
      [],
      [],
      [
        {
          id: 'RP-T-RSS-1',
          creatorId: 'T-RSS',
          platform: 'blog',
          title: 'Latest AI Benchmark Report',
          url: 'https://example.ai/posts/1',
          publishedAt: nowIso,
        },
      ]
    );

    expect(customRepo.getRecentPostsByCreatorId('T-RSS')).toHaveLength(1);
    expect(customRepo.getCreatorActivity(quietCreator).level).toBe('high');
  });
});
