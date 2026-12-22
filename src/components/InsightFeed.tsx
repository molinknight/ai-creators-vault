import { ExternalLink, Eye, Flame, Layers, Lightbulb, Rss, Sparkles } from 'lucide-react';
import {
  formatRelativeTime,
  getReferenceNowMs,
  type VaultRepository,
} from '../services/vaultRepository';
import {
  DOMAIN_META,
  type CreatorProfile,
  type CuratedInsight,
  type InsightFeedItem,
} from '../types/vault';
import {
  CreatorAvatar,
  EntityBadge,
  JikeBrandIcon,
  TierBadge,
  XBrandIcon,
  YouTubeBrandIcon,
} from './AvatarBadge';

interface InsightFeedProps {
  repo: VaultRepository;
  insights: CuratedInsight[];
  highlightedId: string | null;
  onOpenCreator: (creator: CreatorProfile) => void;
}

function getBucket(publishedAt: string, nowMs: number): '今日' | '本周' | '更早' {
  const diffDays = (nowMs - new Date(publishedAt).getTime()) / (24 * 3600 * 1000);
  if (diffDays <= 1.2) return '今日';
  if (diffDays <= 7) return '本周';
  return '更早';
}

export function InsightFeed({
  repo,
  insights,
  highlightedId,
  onOpenCreator,
}: InsightFeedProps) {
  const nowMs = getReferenceNowMs();

  if (insights.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
        <p className="text-sm text-[var(--text-secondary)]">
          当前筛选条件下暂无高价值情报，试试切换平台、领域或清空搜索关键词。
        </p>
      </div>
    );
  }

  const feedItems = repo.groupInsightsIntoFeedItems(insights);

  const buckets: Record<'今日' | '本周' | '更早', InsightFeedItem[]> = {
    今日: [],
    本周: [],
    更早: [],
  };

  for (const item of feedItems) {
    buckets[getBucket(item.latestPublishedAt, nowMs)].push(item);
  }

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 pb-12 sm:px-6">
      {(['今日', '本周', '更早'] as const).map((bucketName) => {
        const list = buckets[bucketName];
        if (list.length === 0) return null;

        const topicCount = list.filter((item) => item.kind === 'topic').length;
        const totalInsightsInBucket = list.reduce(
          (sum, item) => sum + (item.kind === 'topic' ? item.insights.length : 1),
          0
        );

        return (
          <div key={bucketName}>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs font-bold text-[var(--text-primary)]">
                {bucketName === '今日' && (
                  <span className="live-pulse h-1.5 w-1.5 rounded-full bg-emerald-400" />
                )}
                {bucketName}
              </span>
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                {topicCount > 0
                  ? `${topicCount} 组多信源热议 · 共 ${totalInsightsInBucket} 条精选`
                  : `${totalInsightsInBucket} 条精选`}
              </span>
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {list.map((item) => {
                if (item.kind === 'topic') {
                  const {
                    topic,
                    insights: groupInsights,
                    maxScore,
                    latestPublishedAt,
                    heatLevel,
                  } = item;
                  const heatLabel =
                    heatLevel === 'boiling'
                      ? '全网沸腾'
                      : heatLevel === 'rising'
                        ? '热议升温'
                        : '沉淀复盘';
                  const heatBadgeClass =
                    heatLevel === 'boiling'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      : heatLevel === 'rising'
                        ? 'border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
                  const uniqueCreators: CreatorProfile[] = [];
                  const seen = new Set<string>();
                  for (const ins of groupInsights) {
                    if (seen.has(ins.creatorId)) continue;
                    seen.add(ins.creatorId);
                    const c = repo.getCreatorById(ins.creatorId);
                    if (c) uniqueCreators.push(c);
                  }

                  const isHighlighted =
                    highlightedId === topic.id ||
                    groupInsights.some((ins) => ins.id === highlightedId);

                  return (
                    <article
                      key={topic.id}
                      id={`topic-${topic.id}`}
                      className={`vault-card flex flex-col rounded-2xl p-4 sm:p-6 lg:col-span-2 ${
                        isHighlighted ? 'ring-2 ring-[var(--accent-primary)]' : ''
                      }`}
                    >
                      {/* 顶部：多信源热议标识 + 参与博主头像堆叠 */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${heatBadgeClass}`}
                          >
                            {heatLevel === 'boiling' ? (
                              <Flame className="h-3 w-3" />
                            ) : (
                              <Layers className="h-3 w-3" />
                            )}
                            {heatLabel} · {uniqueCreators.length} 位观点
                          </span>
                          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                            {DOMAIN_META[topic.domain].shortLabel}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                            最新更新 {formatRelativeTime(latestPublishedAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center -space-x-2">
                            {uniqueCreators.slice(0, 5).map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                title={`查看 ${c.name} 档案`}
                                onClick={() => onOpenCreator(c)}
                                className="relative rounded-full ring-2 ring-[var(--bg-card)] transition-transform hover:z-10 hover:scale-110"
                              >
                                <CreatorAvatar creator={c} size="xs" />
                              </button>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[var(--accent-primary)]">
                            <Flame className="h-3 w-3" />
                            最高 {maxScore}.0 分
                          </span>
                        </div>
                      </div>

                      {/* 话题标题与综合背景 */}
                      <div className="mt-3.5">
                        <h3 className="font-editorial text-lg leading-snug font-bold text-[var(--text-primary)] sm:text-xl">
                          {topic.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                          {topic.summary}
                        </p>
                        {topic.angles && topic.angles.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-semibold text-[var(--accent-primary)]">
                              推荐切口：
                            </span>
                            {topic.angles.map((angle) => (
                              <span
                                key={angle}
                                className="rounded-md border border-[var(--accent-primary)]/20 bg-[var(--accent-primary)]/8 px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                              >
                                {angle}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 多信源观点圆桌列表 */}
                      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {groupInsights.map((ins) => {
                          const creator = repo.getCreatorById(ins.creatorId);
                          const isInsHighlighted = highlightedId === ins.id;
                          return (
                            <div
                              key={ins.id}
                              id={`insight-${ins.id}`}
                              className={`flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-3.5 transition-colors hover:border-[var(--border-strong)] ${
                                isInsHighlighted ? 'ring-1 ring-[var(--accent-primary)]' : ''
                              }`}
                            >
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  {creator ? (
                                    <button
                                      type="button"
                                      onClick={() => onOpenCreator(creator)}
                                      className="group flex min-w-0 items-center gap-2 text-left"
                                    >
                                      <CreatorAvatar creator={creator} size="xs" />
                                      <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="truncate text-xs font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                                            {creator.name}
                                          </span>
                                          <EntityBadge creator={creator} />
                                          <TierBadge creator={creator} />
                                        </div>
                                      </div>
                                    </button>
                                  ) : (
                                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                                      {ins.creatorId}
                                    </span>
                                  )}

                                  <div className="flex shrink-0 items-center gap-1.5">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        ins.platform === 'jike'
                                          ? 'bg-[#FFE411] text-slate-950'
                                          : ins.platform === 'youtube'
                                            ? 'bg-[#E62117] text-white'
                                            : ins.platform === 'blog'
                                              ? 'bg-[#EA580C] text-white'
                                              : 'bg-slate-900 text-white'
                                      }`}
                                    >
                                      {ins.platform === 'x' && (
                                        <>
                                          <XBrandIcon className="h-2.5 w-2.5" />
                                          <span>推特</span>
                                        </>
                                      )}
                                      {ins.platform === 'jike' && (
                                        <>
                                          <JikeBrandIcon className="h-2.5 w-2.5" />
                                          <span>即刻</span>
                                        </>
                                      )}
                                      {ins.platform === 'youtube' && (
                                        <>
                                          <YouTubeBrandIcon className="h-3 w-3" />
                                          <span>YouTube</span>
                                        </>
                                      )}
                                      {ins.platform === 'blog' && (
                                        <>
                                          <Rss className="h-2.5 w-2.5" />
                                          <span>博客</span>
                                        </>
                                      )}
                                    </span>
                                    <span className="font-mono-tabular text-[10px] font-semibold text-[var(--accent-primary)]">
                                      {ins.score}.0 分
                                    </span>
                                  </div>
                                </div>

                                <h4 className="mt-2.5 text-[13px] leading-snug font-bold text-[var(--text-primary)]">
                                  {ins.title}
                                </h4>
                                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                                  {ins.summary}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
                                <span className="font-mono-tabular text-[var(--text-muted)]">
                                  {formatRelativeTime(ins.publishedAt)}
                                </span>
                                <div className="flex items-center gap-2">
                                  {creator && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenCreator(creator)}
                                      className="btn-inspect-profile cursor-pointer"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      <span>博主档案</span>
                                    </button>
                                  )}
                                  <a
                                    href={ins.sourceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn-visit-primary"
                                  >
                                    <span>查看原文</span>
                                    <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* 底部话题标签 */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3">
                        {topic.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                }

                // 单条独立高价值情报卡
                const ins = item.insight;
                const creator = repo.getCreatorById(ins.creatorId);
                const isTop = ins.score === 5;
                const isHighlighted = highlightedId === ins.id;

                return (
                  <article
                    key={ins.id}
                    id={`insight-${ins.id}`}
                    className={`vault-card flex flex-col justify-between rounded-2xl p-5 ${
                      isTop ? 'border-[var(--accent-primary)]/40' : ''
                    } ${isHighlighted ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                  >
                    <div>
                      {/* 顶部：对应博主 + 平台 + 分值 */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {creator ? (
                          <button
                            type="button"
                            onClick={() => onOpenCreator(creator)}
                            className="group flex items-center gap-2.5 text-left"
                          >
                            <CreatorAvatar creator={creator} size="sm" />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                                  {creator.name}
                                </span>
                                <EntityBadge creator={creator} />
                                <TierBadge creator={creator} />
                              </div>
                              <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                                {ins.platform === 'x'
                                  ? creator.platforms.x?.handle
                                  : ins.platform === 'jike'
                                    ? `即刻 · ${creator.platforms.jike?.handle}`
                                    : ins.platform === 'youtube'
                                      ? `YouTube · ${creator.platforms.youtube?.handle}`
                                      : creator.platforms.blog?.handle ?? creator.name}
                                {' · '}
                                {formatRelativeTime(ins.publishedAt)}
                              </div>
                            </div>
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-[var(--text-muted)]">
                            {ins.creatorId}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              ins.platform === 'jike'
                                ? 'bg-[#FFE411] text-slate-950'
                                : ins.platform === 'youtube'
                                  ? 'bg-[#E62117] text-white'
                                  : ins.platform === 'blog'
                                    ? 'bg-[#EA580C] text-white'
                                    : 'bg-slate-900 text-white'
                            }`}
                          >
                            {ins.platform === 'x' && (
                              <>
                                <XBrandIcon className="h-2.5 w-2.5" />
                                <span>推特</span>
                              </>
                            )}
                            {ins.platform === 'jike' && (
                              <>
                                <JikeBrandIcon className="h-3 w-3" />
                                <span>即刻</span>
                              </>
                            )}
                            {ins.platform === 'youtube' && (
                              <>
                                <YouTubeBrandIcon className="h-3 w-3" />
                                <span>YouTube</span>
                              </>
                            )}
                            {ins.platform === 'blog' && (
                              <>
                                <Rss className="h-2.5 w-2.5" />
                                <span>博客</span>
                              </>
                            )}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold ${
                              isTop
                                ? 'border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {isTop ? (
                              <Flame className="h-3 w-3" />
                            ) : (
                              <Sparkles className="h-3 w-3" />
                            )}
                            {ins.score}.0 分
                          </span>
                        </div>
                      </div>

                      {/* 标题与摘要 */}
                      <h3 className="font-editorial mt-3.5 text-[18px] leading-snug font-semibold text-[var(--text-primary)]">
                        {ins.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {ins.summary}
                      </p>

                      {/* 选题与参考价值 */}
                      <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <span className="mr-1 inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]">
                          <Lightbulb className="h-3.5 w-3.5" />
                          参考价值：
                        </span>
                        {ins.whyItMatters}
                      </div>
                    </div>

                    {/* 底部标签与直达按钮 */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                          {DOMAIN_META[ins.domain].shortLabel}
                        </span>
                        {ins.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        {creator && (
                          <button
                            type="button"
                            onClick={() => onOpenCreator(creator)}
                            className="btn-inspect-profile cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>博主档案</span>
                          </button>
                        )}
                        <a
                          href={ins.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-visit-primary"
                        >
                          <span>查看原文</span>
                          <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
