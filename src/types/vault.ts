export type PlatformKey = 'x' | 'jike' | 'youtube' | 'blog';

export type EntityType = 'individual' | 'organization';

export type ActivityLevel = 'high' | 'steady' | 'quiet';

export type TopicHeatLevel = 'boiling' | 'rising' | 'archived';

export type CreatorDomain =
  | 'llm-research'
  | 'ai-coding'
  | 'indie-product'
  | 'ai-media'
  | 'tools-agent'
  | 'ai-business';

export type ViewMode = 'masonry' | 'compact' | 'list';

export type MainTab = 'gallery' | 'insights' | 'collections';

export type SortMode = 'latest-insight' | 'followers-desc' | 'archived-desc' | 'name-asc';

export type PlatformFilter = 'all' | PlatformKey;

export type EntityFilter = 'all' | 'individual' | 'organization';

export type CreatorTier = 'top' | 'featured' | 'rising' | 'grassroots';

export type TierFilter = 'all' | CreatorTier;

export type DomainFilter = 'all' | CreatorDomain | 'archived';

export interface PlatformAccount {
  handle: string;
  url: string;
  rssUrl?: string;
  followers?: number;
  followersLabel?: string;
  verified?: boolean;
}

export interface TimelineChange {
  date: string;
  field: string;
  oldValue?: string;
  newValue: string;
}

export interface CreatorProfile {
  id: string;
  name: string;
  aliases?: string[];
  entityType: EntityType;
  avatar?: string;
  banner?: string;
  bio: string;
  curatorNote: string;
  domains: CreatorDomain[];
  tags: string[];
  tier: CreatorTier;
  status: 'active' | 'archived';
  platforms: {
    x?: PlatformAccount;
    jike?: PlatformAccount;
    youtube?: PlatformAccount;
    blog?: PlatformAccount;
  };
  github?: string;
  lastActiveAt?: string;
  archivedAt: string;
  updatedAt: string;
  timeline: TimelineChange[];
}

export interface CuratedCollection {
  id: string;
  scenario: string;
  title: string;
  subtitle: string;
  curatorReason: string;
  creatorIds: string[];
  tags: string[];
}

export interface CuratedTopic {
  id: string;
  title: string;
  summary: string;
  angles?: string[];
  domain: CreatorDomain;
  tags: string[];
  createdAt: string;
}

export interface CuratedInsight {
  id: string;
  creatorId: string;
  topicId?: string;
  platform: PlatformKey;
  title: string;
  summary: string;
  whyItMatters: string;
  score: 4 | 5;
  domain: CreatorDomain;
  tags: string[];
  sourceUrl: string;
  publishedAt: string;
  curatedAt: string;
}

export interface RecentPostIndex {
  id: string;
  creatorId: string;
  platform: PlatformKey;
  title: string;
  url: string;
  publishedAt: string;
}

export type InsightFeedItem =
  | {
      kind: 'topic';
      id: string;
      topic: CuratedTopic;
      insights: CuratedInsight[];
      latestPublishedAt: string;
      maxScore: 4 | 5;
      heatScore: number;
      heatLevel: TopicHeatLevel;
    }
  | {
      kind: 'single';
      id: string;
      insight: CuratedInsight;
      latestPublishedAt: string;
    };

export const DOMAIN_META: Record<
  CreatorDomain,
  { label: string; shortLabel: string; accent: string; gradient: string }
> = {
  'llm-research': {
    label: '大模型与研究',
    shortLabel: '大模型',
    accent: '#38bdf8',
    gradient: 'linear-gradient(135deg, #0c1f3d 0%, #1d4ed8 55%, #0ea5e9 100%)',
  },
  'ai-coding': {
    label: 'AI 编程',
    shortLabel: 'AI 编程',
    accent: '#a855f7',
    gradient: 'linear-gradient(135deg, #1f1035 0%, #6d28d9 55%, #ec4899 100%)',
  },
  'indie-product': {
    label: '独立开发与产品',
    shortLabel: '独立产品',
    accent: '#10b981',
    gradient: 'linear-gradient(135deg, #06281e 0%, #047857 55%, #14b8a6 100%)',
  },
  'ai-media': {
    label: 'AI 自媒体与实战',
    shortLabel: '自媒体实战',
    accent: '#f59e0b',
    gradient: 'linear-gradient(135deg, #2d1606 0%, #b45309 55%, #f59e0b 100%)',
  },
  'tools-agent': {
    label: '工具与 Agent',
    shortLabel: '工具 Agent',
    accent: '#f43f5e',
    gradient: 'linear-gradient(135deg, #2c0b1e 0%, #be123c 55%, #f97316 100%)',
  },
  'ai-business': {
    label: '搞钱与投资',
    shortLabel: '搞钱/投资',
    accent: '#059669',
    gradient: 'linear-gradient(135deg, #062c22 0%, #047857 55%, #ca8a04 100%)',
  },
};
