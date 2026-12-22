import { useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Flame,
  Globe,
  History,
  Layers,
  Rss,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  formatRelativeTime,
  getCreatorPlatformEntries,
  type VaultRepository,
} from '../services/vaultRepository';
import { DOMAIN_META, type CreatorProfile, type PlatformKey } from '../types/vault';
import {
  ActivityDot,
  BlogBrandIcon,
  CreatorAvatar,
  EntityBadge,
  FollowerPill,
  getPrimaryGradient,
  GitHubBrandIcon,
  JikeBrandIcon,
  TierBadge,
  XBrandIcon,
  YouTubeBrandIcon,
} from './AvatarBadge';

interface CreatorDrawerProps {
  creator: CreatorProfile | null;
  repo: VaultRepository;
  onClose: () => void;
  onNotify: (msg: string) => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenCollection?: (collectionId: string) => void;
  onSelectCreator?: (creator: CreatorProfile) => void;
}

const INSIGHT_PLATFORM_LABEL: Record<PlatformKey, string> = {
  x: 'X (推特)',
  jike: '即刻',
  youtube: 'YouTube',
  blog: '博客/官网',
};

function PlatformIconChip({ platform }: { platform: PlatformKey }) {
  if (platform === 'x') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white">
        <XBrandIcon className="h-3 w-3" />
      </span>
    );
  }
  if (platform === 'jike') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FFE411] text-slate-950">
        <JikeBrandIcon className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (platform === 'youtube') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#E62117] text-white">
        <YouTubeBrandIcon className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EA580C] text-white">
      <BlogBrandIcon className="h-3 w-3" />
    </span>
  );
}

export function CreatorDrawer({
  creator,
  repo,
  onClose,
  onNotify,
  onOpenTopic,
  onOpenCollection,
  onSelectCreator,
}: CreatorDrawerProps) {
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  if (!creator) return null;

  const insights = repo.getInsightsByCreatorId(creator.id);
  const recentPosts = repo.getRecentPostsByCreatorId(creator.id, 5);
  const activity = repo.getCreatorActivity(creator);
  const platformEntries = getCreatorPlatformEntries(creator);
  const collections = repo.getCollectionsForCreator(creator.id);
  const similarCreators = repo.getSimilarCreators(creator.id, 3);
  const topicCount = new Set(insights.map((i) => i.topicId).filter(Boolean)).size;
  const showBannerImg = Boolean(creator.banner) && !bannerFailed;

  const handleCopyId = async () => {
    await navigator.clipboard?.writeText(creator.id);
    onNotify(`已复制信源编号 ${creator.id}`);
  };

  const handleCopyMarkdown = async () => {
    const md = repo.formatCreatorMarkdown(creator);
    await navigator.clipboard?.writeText(md);
    onNotify(`已复制「${creator.name}」的 Markdown 档案`);
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-end bg-black/65 backdrop-blur-sm sm:items-stretch"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${creator.name} 博主档案`}
        className="animate-drawer-in flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[var(--border-strong)] shadow-2xl sm:h-full sm:max-w-xl sm:rounded-none sm:border-t-0 sm:border-l"
        style={{ background: 'var(--drawer-bg)' }}
      >
        {/* 滚动内容区 */}
        <div className="flex-1 overflow-y-auto pb-8">
          {/* 顶部背景板 */}
          <div
            className="banner-surface relative h-28 border-b border-[var(--border-subtle)] sm:h-30"
            style={{ background: getPrimaryGradient(creator) }}
          >
            {showBannerImg && (
              <>
                <img
                  src={creator.banner}
                  alt={`${creator.name} 主页背景板`}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/15 to-black/30" />
              </>
            )}
            <div className="relative z-10 flex items-center justify-between px-5 pt-3.5">
              <button
                type="button"
                onClick={handleCopyId}
                title={`已归档策展信源 · 点击复制编号 ${creator.id}`}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 font-mono-tabular text-[10px] font-semibold tracking-wider text-white backdrop-blur-md transition-colors hover:bg-slate-900"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>ARCHIVE CERTIFIED · AI-VAULT-{creator.id}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭档案抽屉"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-md transition-colors hover:bg-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="px-5 sm:px-6">
            {/* ==================== 模块 1：博主概览（身份 + 策展判断 + 简介与领域） ==================== */}
            <section className="pb-6">
              <div className="flex items-start justify-between gap-3">
                <div className="relative z-10 -mt-8">
                  <CreatorAvatar creator={creator} size="lg" />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5 pt-3">
                  <EntityBadge creator={creator} />
                  <TierBadge creator={creator} />
                  <ActivityDot
                    level={activity.level}
                    label={`${activity.label} · ${formatRelativeTime(activity.lastActiveAt)}`}
                    variant="inline"
                    tooltip={`账号活跃度：${activity.label}（最近活跃 ${formatRelativeTime(activity.lastActiveAt)}）`}
                  />
                </div>
              </div>

              {/* 客观基础信息完整连贯：名字 -> 别名 -> 个人简介 -> 领域与标签 */}
              <div className="mt-3.5">
                <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {creator.name}
                </h2>
                {creator.aliases && creator.aliases.length > 0 && (
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    别名 / 异名：{creator.aliases.join(' · ')}
                  </p>
                )}
              </div>

              <p className="mt-3 text-xs leading-[1.7] text-[var(--text-secondary)]">
                {creator.bio}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {creator.domains.map((d) => (
                  <span
                    key={d}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                  >
                    {DOMAIN_META[d].label}
                  </span>
                ))}
                {creator.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[var(--bg-subtle)]/70 px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* 策展人主观评语置于客观资料之后收尾，用编辑感左竖线替代四边框 */}
              <blockquote className="mt-4 rounded-r-xl border-l-2 border-[var(--accent-primary)]/60 bg-[var(--bg-subtle)]/65 py-2.5 pr-3.5 pl-3 text-xs leading-relaxed text-[var(--text-primary)]">
                <span className="font-semibold text-[var(--accent-primary)]">策展推荐 · </span>
                {creator.curatorNote}
              </blockquote>
            </section>

            {/* ==================== 模块 2：活跃平台（平等并列，独立粉丝统计） ==================== */}
            <section className="border-t border-[var(--border-subtle)] py-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-primary)]">
                  <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>活跃平台 ({platformEntries.length + (creator.github ? 1 : 0)})</span>
                </h3>
                {platformEntries.length >= 2 && (
                  <span className="text-[11px] text-[var(--text-muted)]">
                    各平台粉丝独立统计
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-2">
                {platformEntries.map((entry) => (
                  <a
                    key={entry.platform}
                    href={entry.account.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 py-2.5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <PlatformIconChip platform={entry.platform} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {entry.label}
                          </span>
                          <span className="font-mono-tabular truncate text-xs text-[var(--accent-primary)] group-hover:underline">
                            {entry.account.handle}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.account.followersLabel ? (
                        <FollowerPill
                          label={entry.account.followersLabel}
                          platform={entry.platform}
                        />
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {entry.platform === 'blog' ? '一手信源' : '已收录'}
                        </span>
                      )}
                      <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]" />
                    </div>
                  </a>
                ))}

                {creator.github && (
                  <a
                    href={creator.github}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3 py-2.5 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#24292F] text-white">
                        <GitHubBrandIcon className="h-3.5 w-3.5" />
                      </span>
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          GitHub
                        </span>
                        <span className="font-mono-tabular truncate text-xs text-[var(--accent-primary)] group-hover:underline">
                          {creator.github.replace(/^https?:\/\/(www\.)?github\.com\//i, '@')}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]" />
                  </a>
                )}
              </div>
            </section>

            {/* ==================== 模块 3：高价值精选动态 ==================== */}
            <section className="border-t border-[var(--border-subtle)] py-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-primary)]">
                  <Flame className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>高价值精选动态 ({insights.length})</span>
                </h3>
                {topicCount > 0 && (
                  <span className="rounded-full bg-[var(--accent-primary)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)]">
                    参与 {topicCount} 组热议话题
                  </span>
                )}
              </div>

              {insights.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--text-muted)]">
                  近期暂无收录精选动态，持续追踪更新中。
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {insights.map((ins, idx) => (
                    <div
                      key={ins.id}
                      className={`rounded-xl border p-3.5 ${
                        idx === 0
                          ? 'border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/6'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          {idx === 0 && (
                            <span className="rounded bg-[var(--accent-primary)]/14 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                              最新
                            </span>
                          )}
                          <span className="font-mono-tabular font-semibold text-[var(--accent-primary)]">
                            {ins.score}.0 分
                          </span>
                          <span className="text-[var(--text-muted)]">
                            · {INSIGHT_PLATFORM_LABEL[ins.platform]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-tabular text-[var(--text-muted)]">
                            {formatRelativeTime(ins.publishedAt)}
                          </span>
                          <a
                            href={ins.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[var(--accent-primary)] hover:underline"
                          >
                            原帖
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <h4 className="mt-2 text-[13px] leading-snug font-bold text-[var(--text-primary)]">
                        {ins.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {ins.summary}
                      </p>

                      {/* 完整展示参考价值，不再截断 */}
                      <div className="mt-2.5 rounded-lg bg-[var(--bg-card)]/80 px-2.5 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">参考价值：</span>
                        {ins.whyItMatters}
                      </div>

                      {ins.topicId &&
                        onOpenTopic &&
                        (() => {
                          const topicInsights = repo.getInsightsByTopicId(ins.topicId);
                          const otherCount = new Set(
                            topicInsights
                              .filter((t) => t.creatorId !== creator.id)
                              .map((t) => t.creatorId)
                          ).size;
                          if (otherCount === 0) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => onOpenTopic(ins.topicId!)}
                              className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/8 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)]/14"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Layers className="h-3 w-3 shrink-0" />
                                参与多信源话题讨论 · 查看其他 {otherCount} 位观点
                              </span>
                              <ArrowRight className="h-3 w-3 shrink-0" />
                            </button>
                          );
                        })()}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ==================== 模块 3.5：近期动态索引（纯标题直达原站，不搬运正文） ==================== */}
            {recentPosts.length > 0 && (
              <section className="border-t border-[var(--border-subtle)] py-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-primary)]">
                    <Rss className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>近期动态索引 ({recentPosts.length})</span>
                  </h3>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    仅索引标题 · 点击直达原站
                  </span>
                </div>
                <div className="mt-3 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45">
                  {recentPosts.map((post) => (
                    <a
                      key={post.id}
                      href={post.url}
                      target="_blank"
                      rel="noreferrer"
                      title={post.title}
                      className="group flex items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                          {INSIGHT_PLATFORM_LABEL[post.platform]}
                        </span>
                        <span className="truncate text-xs text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {post.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono-tabular">
                          {formatRelativeTime(post.publishedAt)}
                        </span>
                        <ExternalLink className="h-3 w-3 transition-colors group-hover:text-[var(--accent-primary)]" />
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* ==================== 模块 4：入选主题清单（反向关联） ==================== */}
            {collections.length > 0 && (
              <section className="border-t border-[var(--border-subtle)] py-6">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-primary)]">
                  <BookmarkCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>入选主题清单 ({collections.length})</span>
                </h3>
                <div className="mt-3 space-y-2">
                  {collections.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onOpenCollection?.(col.id)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 px-3.5 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[var(--accent-primary)]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                            {col.scenario}
                          </span>
                          <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                            {col.title}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-[var(--text-muted)]">
                          {col.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ==================== 模块 5：同领域相似信源 ==================== */}
            {similarCreators.length > 0 && (
              <section className="border-t border-[var(--border-subtle)] py-6">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>同领域相似信源</span>
                </h3>
                <div className="mt-3 space-y-2">
                  {similarCreators.map((sim) => (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => onSelectCreator?.(sim)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 px-3 py-2 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CreatorAvatar creator={sim} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                              {sim.name}
                            </span>
                            <TierBadge creator={sim} />
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                            {sim.curatorNote}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* ==================== 模块 6：档案更新记录（轻量折叠） ==================== */}
            <section className="border-t border-[var(--border-subtle)] pt-5">
              <button
                type="button"
                onClick={() => setTimelineOpen((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-1 py-1 text-left transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[var(--text-secondary)]">
                  <History className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>档案更新记录 ({creator.timeline.length})</span>
                </span>
                {timelineOpen ? (
                  <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </button>

              {timelineOpen && (
                <div className="mt-3 space-y-2.5">
                  {creator.timeline.map((item, idx) => (
                    <div
                      key={`${item.date}-${idx}`}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3 font-mono-tabular text-[11px]"
                    >
                      <div className="flex items-center justify-between text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {item.field}
                        </span>
                        <span>{item.date}</span>
                      </div>
                      {item.oldValue && (
                        <div className="mt-1.5 rounded bg-rose-500/12 px-2 py-1 text-rose-500 line-through">
                          - 旧：{item.oldValue}
                        </div>
                      )}
                      <div className="mt-1 rounded bg-emerald-500/12 px-2 py-1 text-emerald-600 dark:text-emerald-400">
                        + 新：{item.newValue}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* 底部固定操作栏：所有平台平等并列，不再区分主次 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle-hover)]"
            >
              <FileText className="h-3.5 w-3.5" />
              复制 Markdown
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {creator.platforms.x && (
              <a
                href={creator.platforms.x.url}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <span>访问 X</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            )}
            {creator.platforms.jike && (
              <a
                href={creator.platforms.jike.url}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <span>访问即刻</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            )}
            {creator.platforms.youtube && (
              <a
                href={creator.platforms.youtube.url}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <span>访问 YouTube</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            )}
            {creator.platforms.blog && (
              <a
                href={creator.platforms.blog.url}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <span>访问官网</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            )}
            {creator.github && (
              <a
                href={creator.github}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <GitHubBrandIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
