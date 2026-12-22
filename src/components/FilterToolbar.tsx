import {
  Award,
  Bot,
  BrainCircuit,
  Building2,
  Code2,
  Crown,
  Flame,
  Ghost,
  Globe,
  Grid2x2,
  LayoutGrid,
  List,
  PenTool,
  Rocket,
  RotateCcw,
  Sprout,
  TrendingUp,
  User,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { VaultStats } from '../services/vaultRepository';
import { BlogBrandIcon, JikeBrandIcon, XBrandIcon, YouTubeBrandIcon } from './AvatarBadge';
import {
  DOMAIN_META,
  type CreatorDomain,
  type DomainFilter,
  type EntityFilter,
  type PlatformFilter,
  type SortMode,
  type TierFilter,
  type ViewMode,
} from '../types/vault';

interface FilterToolbarProps {
  mainTab: 'gallery' | 'insights';
  stats: VaultStats;
  platform: PlatformFilter;
  onPlatformChange: (p: PlatformFilter) => void;
  entityType: EntityFilter;
  onEntityTypeChange: (e: EntityFilter) => void;
  tier: TierFilter;
  onTierChange: (t: TierFilter) => void;
  domain: DomainFilter;
  onDomainChange: (d: DomainFilter) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  sortBy: SortMode;
  onSortByChange: (s: SortMode) => void;
  minScore: 0 | 4 | 5;
  onMinScoreChange: (s: 0 | 4 | 5) => void;
  resultCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const DOMAIN_ORDER: CreatorDomain[] = [
  'llm-research',
  'ai-coding',
  'indie-product',
  'ai-business',
  'ai-media',
  'tools-agent',
];

const DOMAIN_ICONS: Record<CreatorDomain, ComponentType<{ className?: string }>> = {
  'llm-research': BrainCircuit,
  'ai-coding': Code2,
  'indie-product': Rocket,
  'ai-business': TrendingUp,
  'ai-media': PenTool,
  'tools-agent': Bot,
};

export function FilterToolbar({
  mainTab,
  stats,
  platform,
  onPlatformChange,
  entityType,
  onEntityTypeChange,
  tier,
  onTierChange,
  domain,
  onDomainChange,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  minScore,
  onMinScoreChange,
  resultCount,
  hasActiveFilters,
  onResetFilters,
}: FilterToolbarProps) {
  return (
    <section className="mx-auto mt-2 max-w-7xl px-4 pb-3 sm:px-6">
      {/* 区块 1：当前页结果统计 + 专属视图/排序或分值控制（一级导航已迁至顶栏） */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-subtle)] pb-3 text-xs text-[var(--text-muted)]">
        <div className="flex items-center gap-2.5">
          <span>
            共呈现{' '}
            <strong className="font-mono-tabular text-[var(--text-primary)]">{resultCount}</strong>{' '}
            {mainTab === 'gallery' ? '位信源' : '条精选情报'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
              重置筛选
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mainTab === 'gallery' ? (
            <>
              <select
                aria-label="排序方式"
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as SortMode)}
                className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="latest-insight">排序：最新动态优先</option>
                <option value="followers-desc">排序：影响力从高到低</option>
                <option value="archived-desc">排序：归档时间最近</option>
                <option value="name-asc">排序：名称 (A → Z)</option>
              </select>

              <div
                role="radiogroup"
                aria-label="画廊视图模式"
                className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5"
              >
                {(
                  [
                    ['masonry', '瀑布流 (1)', LayoutGrid],
                    ['compact', '紧凑网格 (2)', Grid2x2],
                    ['list', '数据列表 (3)', List],
                  ] as const
                ).map(([mode, title, Icon]) => (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={viewMode === mode}
                    title={title}
                    onClick={() => onViewModeChange(mode)}
                    className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                      viewMode === mode
                        ? 'bg-[var(--bg-subtle-hover)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5">
              {(
                [
                  [0, '全部 4-5 分'],
                  [5, '仅 5 分重磅'],
                ] as [0 | 4 | 5, string][]
              ).map(([score, label]) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => onMinScoreChange(score)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    minScore === score
                      ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {score === 5 && <Flame className="h-3 w-3" />}
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 区块 2：悬浮在画廊底色上的轻盈筛选区（移动端横向丝滑滑动，桌面端自动换行） */}
      <div className="mt-3.5 space-y-2.5 sm:mt-4 sm:space-y-3">
        {/* 行 1：悬浮圆角领域胶囊 */}
        <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button
            type="button"
            onClick={() => onDomainChange('all')}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shadow-2xs transition-all ${
              domain === 'all'
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-page)] shadow-sm'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>全部领域</span>
            <span
              className={`rounded-full px-1.5 py-0.2 font-mono-tabular text-[10px] font-semibold ${
                domain === 'all'
                  ? 'bg-white/20 text-[var(--bg-page)]'
                  : 'bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)]'
              }`}
            >
              {stats.activeCreators}
            </span>
          </button>

          {DOMAIN_ORDER.map((d) => {
            const Icon = DOMAIN_ICONS[d];
            const active = domain === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onDomainChange(d)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shadow-2xs transition-all ${
                  active
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-page)] shadow-sm'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{DOMAIN_META[d].label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono-tabular text-[10px] font-semibold ${
                    active
                      ? 'bg-white/20 text-[var(--bg-page)]'
                      : 'bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)]'
                  }`}
                >
                  {stats.domainCounts[d]}
                </span>
              </button>
            );
          })}

          {mainTab === 'gallery' && (
            <button
              type="button"
              onClick={() => onDomainChange('archived')}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shadow-2xs transition-all ${
                domain === 'archived'
                  ? 'border-slate-700 bg-slate-700 text-white shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Ghost className="h-3.5 w-3.5" />
              <span>停更归档</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono-tabular text-[10px] font-semibold ${
                  domain === 'archived'
                    ? 'bg-white/20 text-white'
                    : 'bg-[var(--bg-subtle-hover)] text-[var(--text-secondary)]'
                }`}
              >
                {stats.archivedCreators}
              </span>
            </button>
          )}
        </div>

        {/* 行 2：三组正交属性轻分隔（移动端横向滑动不占高度，桌面端自然展开） */}
        <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-x-4 overflow-x-auto px-4 pt-0.5 text-xs sm:mx-0 sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:overflow-visible sm:px-0">
          {/* 平台 */}
          <div className="flex shrink-0 items-center gap-1">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
              <Globe className="h-3 w-3" />
              平台
            </span>
            {(
              [
                ['all', '全部'],
                ['x', '推特'],
                ['jike', '即刻'],
                ['youtube', 'YouTube'],
                ['blog', '博客/官网'],
              ] as [PlatformFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onPlatformChange(key)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                  platform === key
                    ? 'bg-[var(--bg-subtle-hover)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {key === 'x' && <XBrandIcon className="h-3 w-3" />}
                {key === 'jike' && <JikeBrandIcon className="h-3.5 w-3.5" monochrome />}
                {key === 'youtube' && <YouTubeBrandIcon className="h-3.5 w-3.5" monochrome />}
                {key === 'blog' && <BlogBrandIcon className="h-3 w-3" />}
                {label}
              </button>
            ))}
          </div>

          <span className="h-3.5 w-px shrink-0 bg-[var(--border-subtle)]" />

          {/* 主体身份 */}
          <div className="flex shrink-0 items-center gap-1">
            <span className="mr-1 text-[11px] font-medium text-[var(--text-muted)]">主体</span>
            {(
              [
                ['all', '全部', null],
                ['individual', '个人博主', User],
                ['organization', '官方机构', Building2],
              ] as [EntityFilter, string, ComponentType<{ className?: string }> | null][]
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => onEntityTypeChange(key)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                  entityType === key
                    ? 'bg-[var(--bg-subtle-hover)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {Icon && <Icon className="h-3 w-3" />}
                {label}
              </button>
            ))}
          </div>

          <span className="h-3.5 w-px shrink-0 bg-[var(--border-subtle)]" />

          {/* 影响力等级（四档：头部 / 精选 / 实战 / 素人宝藏） */}
          <div className="flex shrink-0 items-center gap-1">
            <span className="mr-1 text-[11px] font-medium text-[var(--text-muted)]">等级</span>
            {(
              [
                ['all', '全部', '显示全部影响力等级', null],
                ['top', '头部 (10万+)', '单平台粉丝 ≥ 10 万或行业标杆核心账号', Crown],
                ['featured', '精选 (3万+)', '3万--10万粉或成熟高口碑独立产品/社群主理人', Award],
                ['rising', '实战 (1万+)', '1万--3万粉，跑通真实变现闭环与高频实战复盘', Flame],
                ['grassroots', '素人宝藏', '1万粉以下但极其接地气、持续输出一手实操的宝藏博主', Sprout],
              ] as [TierFilter, string, string, ComponentType<{ className?: string }> | null][]
            ).map(([key, label, tip, Icon]) => (
              <button
                key={key}
                type="button"
                title={tip}
                onClick={() => onTierChange(key)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs transition-colors ${
                  tier === key
                    ? 'bg-[var(--bg-subtle-hover)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {Icon && <Icon className="h-3 w-3" />}
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
