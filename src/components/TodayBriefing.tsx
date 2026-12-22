import { ArrowRight, Flame, Layers, Sparkles } from 'lucide-react';
import {
  formatRelativeTime,
  type VaultRepository,
} from '../services/vaultRepository';
import {
  DOMAIN_META,
  type CreatorProfile,
  type CuratedInsight,
  type InsightFeedItem,
} from '../types/vault';
import { CreatorAvatar } from './AvatarBadge';

interface TodayBriefingProps {
  repo: VaultRepository;
  activeTopics: number;
  recent7dInsights: number;
  onOpenAllInsights: () => void;
  onSelectTopic: (topicId: string) => void;
  onSelectInsight: (insight: CuratedInsight) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
}

export function TodayBriefing({
  repo,
  activeTopics,
  recent7dInsights,
  onOpenAllInsights,
  onSelectTopic,
  onSelectInsight,
  onOpenCreator,
}: TodayBriefingProps) {
  const allGrouped = repo.groupInsightsIntoFeedItems(repo.getAllInsights());
  const topicItems = allGrouped
    .filter((item) => item.kind === 'topic')
    .sort((a, b) => (b.kind === 'topic' ? b.heatScore : 0) - (a.kind === 'topic' ? a.heatScore : 0));
  const topSingles = allGrouped
    .filter((item) => item.kind === 'single')
    .sort((a, b) => {
      if (a.kind !== 'single' || b.kind !== 'single') return 0;
      if (a.insight.score !== b.insight.score) return b.insight.score - a.insight.score;
      return b.latestPublishedAt.localeCompare(a.latestPublishedAt);
    });

  const briefingItems: InsightFeedItem[] = [...topicItems, ...topSingles].slice(0, 5);
  if (briefingItems.length === 0) return null;

  return (
    <section
      aria-label="今日情报速览"
      className="mx-auto max-w-7xl px-4 pb-3 sm:px-6"
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-xs">
        {/* 顶栏：实时状态 + 全部情报入口 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] sm:text-[13px]">
              <span className="live-pulse h-2 w-2 rounded-full bg-emerald-500" />
              今日情报速览
            </span>
            <span className="h-3 w-px bg-[var(--border-subtle)]" />
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {activeTopics} 组多信源热议 · 近 7 日 {recent7dInsights} 条精选
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenAllInsights}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] transition-opacity hover:opacity-80"
          >
            查看全部情报流
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 紧凑 Top 5 列表（多信源热议置顶 + 5 分重磅精选） */}
        <div className="divide-y divide-[var(--border-subtle)]">
          {briefingItems.map((item, idx) => {
            const rankStr = String(idx + 1).padStart(2, '0');
            const isTopic = item.kind === 'topic';

            if (isTopic) {
              const { topic, insights, latestPublishedAt, heatLevel } = item;
              const heatLabel =
                heatLevel === 'boiling'
                  ? '沸腾'
                  : heatLevel === 'rising'
                    ? '升温'
                    : '热议';
              const creators: CreatorProfile[] = [];
              const seen = new Set<string>();
              for (const ins of insights) {
                if (seen.has(ins.creatorId)) continue;
                seen.add(ins.creatorId);
                const c = repo.getCreatorById(ins.creatorId);
                if (c) creators.push(c);
              }

              return (
                <div
                  key={topic.id}
                  onClick={() => onSelectTopic(topic.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTopic(topic.id);
                    }
                  }}
                  className="group flex cursor-pointer flex-col gap-2 px-4 py-3 transition-colors hover:bg-[var(--bg-subtle)]/70 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span className="mt-0.5 shrink-0 font-mono-tabular text-xs font-extrabold text-[var(--accent-primary)]">
                      {rankStr}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            heatLevel === 'boiling'
                              ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                              : 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                          }`}
                        >
                          {heatLevel === 'boiling' ? (
                            <Flame className="h-2.5 w-2.5" />
                          ) : (
                            <Layers className="h-2.5 w-2.5" />
                          )}
                          {heatLabel} · {creators.length} 位
                        </span>
                        <h3 className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                          {topic.title}
                        </h3>
                      </div>

                      {topic.angles && topic.angles.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="text-[var(--text-muted)]">可写切口：</span>
                          {topic.angles.map((angle) => (
                            <span
                              key={angle}
                              className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                            >
                              {angle}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 pl-7 sm:justify-end sm:pl-0">
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center -space-x-2"
                    >
                      {creators.slice(0, 4).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={`查看 ${c.name} 档案`}
                          onClick={() => onOpenCreator(c)}
                          className="relative cursor-pointer rounded-full ring-2 ring-[var(--bg-card)] transition-transform hover:z-10 hover:scale-110"
                        >
                          <CreatorAvatar creator={c} size="xs" />
                        </button>
                      ))}
                    </div>

                    <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {formatRelativeTime(latestPublishedAt)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                  </div>
                </div>
              );
            }

            const ins = item.insight;
            const creator = repo.getCreatorById(ins.creatorId);
            return (
              <div
                key={ins.id}
                onClick={() => onSelectInsight(ins)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectInsight(ins);
                  }
                }}
                className="group flex cursor-pointer flex-col gap-1.5 px-4 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]/70 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                  <span className="mt-0.5 shrink-0 font-mono-tabular text-xs font-bold text-[var(--text-muted)] sm:mt-0">
                    {rankStr}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="hidden shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] sm:inline">
                        {DOMAIN_META[ins.domain].shortLabel}
                      </span>
                      <h3 className="min-w-0 flex-1 truncate text-[13px] font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                        {ins.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 pl-7 sm:justify-end sm:pl-0">
                  {creator && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCreator(creator);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] py-0.5 pr-2 pl-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
                    >
                      <CreatorAvatar creator={creator} size="xs" />
                      <span className="max-w-[90px] truncate">{creator.name}</span>
                    </button>
                  )}

                  <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                    {ins.score === 5 ? (
                      <Flame className="h-3 w-3" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {ins.score}.0
                  </span>

                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {formatRelativeTime(ins.publishedAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
