import { useMemo, useState } from 'react';
import {
  getFollowersForPlatform,
  getMaxFollowers,
  type VaultRepository,
} from '../services/vaultRepository';
import type {
  CreatorProfile,
  CuratedInsight,
  DomainFilter,
  EntityFilter,
  PlatformFilter,
  SortMode,
  TierFilter,
} from '../types/vault';

export interface VaultFilterParams {
  query: string;
  platform: PlatformFilter;
  entityType: EntityFilter;
  tier: TierFilter;
  domain: DomainFilter;
  sortBy: SortMode;
  minScore: 0 | 4 | 5;
}

export function filterCreators(
  repo: VaultRepository,
  params: VaultFilterParams
): CreatorProfile[] {
  const q = params.query.trim().toLowerCase();

  let list = repo.getAllCreators().filter((c) => {
    if (params.domain === 'archived') {
      if (c.status !== 'archived') return false;
    } else {
      if (c.status !== 'active') return false;
      if (params.domain !== 'all' && !c.domains.includes(params.domain)) {
        return false;
      }
    }

    if (params.entityType !== 'all' && c.entityType !== params.entityType) {
      return false;
    }

    if (params.tier !== 'all' && c.tier !== params.tier) {
      return false;
    }

    if (params.platform === 'x' && !c.platforms.x) return false;
    if (params.platform === 'jike' && !c.platforms.jike) return false;
    if (params.platform === 'youtube' && !c.platforms.youtube) return false;
    if (params.platform === 'blog' && !c.platforms.blog) return false;

    if (q) {
      const insights = repo.getInsightsByCreatorId(c.id);
      const haystack = [
        c.id,
        c.name,
        ...(c.aliases ?? []),
        c.bio,
        c.curatorNote,
        ...c.tags,
        c.platforms.x?.handle ?? '',
        c.platforms.jike?.handle ?? '',
        c.platforms.youtube?.handle ?? '',
        c.platforms.blog?.handle ?? '',
        ...insights.map((i) => `${i.title} ${i.summary}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  list = [...list].sort((a, b) => {
    if (params.sortBy === 'latest-insight') {
      const aLatest = repo.getLatestInsightForCreator(a.id)?.publishedAt ?? '';
      const bLatest = repo.getLatestInsightForCreator(b.id)?.publishedAt ?? '';
      if (aLatest !== bLatest) return bLatest.localeCompare(aLatest);
      const platformDiff =
        getFollowersForPlatform(b, params.platform) -
        getFollowersForPlatform(a, params.platform);
      if (platformDiff !== 0) return platformDiff;
      return getMaxFollowers(b) - getMaxFollowers(a);
    }
    if (params.sortBy === 'followers-desc') {
      const platformDiff =
        getFollowersForPlatform(b, params.platform) -
        getFollowersForPlatform(a, params.platform);
      if (platformDiff !== 0) return platformDiff;
      return getMaxFollowers(b) - getMaxFollowers(a);
    }
    if (params.sortBy === 'archived-desc') {
      return b.archivedAt.localeCompare(a.archivedAt);
    }
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  return list;
}

export function filterInsights(
  repo: VaultRepository,
  params: VaultFilterParams
): CuratedInsight[] {
  const q = params.query.trim().toLowerCase();

  return repo.getAllInsights().filter((ins) => {
    const creator = repo.getCreatorById(ins.creatorId);
    if (params.platform !== 'all' && ins.platform !== params.platform) return false;

    if (params.entityType !== 'all' && creator?.entityType !== params.entityType) {
      return false;
    }

    if (params.tier !== 'all' && creator?.tier !== params.tier) {
      return false;
    }

    if (params.domain !== 'all' && params.domain !== 'archived') {
      if (ins.domain !== params.domain) return false;
    }

    if (params.minScore > 0 && ins.score < params.minScore) {
      return false;
    }

    if (q) {
      const topic = ins.topicId ? repo.getTopicById(ins.topicId) : undefined;
      const haystack = [
        ins.title,
        ins.summary,
        ins.whyItMatters,
        ...ins.tags,
        topic?.title ?? '',
        topic?.summary ?? '',
        ...(topic?.tags ?? []),
        creator?.name ?? '',
        creator?.platforms.x?.handle ?? '',
        creator?.platforms.jike?.handle ?? '',
        creator?.platforms.youtube?.handle ?? '',
        creator?.platforms.blog?.handle ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function useVaultFilter(repo: VaultRepository) {
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [entityType, setEntityType] = useState<EntityFilter>('all');
  const [tier, setTier] = useState<TierFilter>('all');
  const [domain, setDomain] = useState<DomainFilter>('all');
  const [sortBy, setSortBy] = useState<SortMode>('latest-insight');
  const [minScore, setMinScore] = useState<0 | 4 | 5>(0);

  const params: VaultFilterParams = useMemo(
    () => ({ query, platform, entityType, tier, domain, sortBy, minScore }),
    [query, platform, entityType, tier, domain, sortBy, minScore]
  );

  const creators = useMemo(() => filterCreators(repo, params), [repo, params]);
  const insights = useMemo(() => filterInsights(repo, params), [repo, params]);

  const resetFilters = () => {
    setQuery('');
    setPlatform('all');
    setEntityType('all');
    setTier('all');
    setDomain('all');
    setMinScore(0);
  };

  return {
    query,
    setQuery,
    platform,
    setPlatform,
    entityType,
    setEntityType,
    tier,
    setTier,
    domain,
    setDomain,
    sortBy,
    setSortBy,
    minScore,
    setMinScore,
    creators,
    insights,
    resetFilters,
  };
}
