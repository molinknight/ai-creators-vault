import { useState, type CSSProperties, type MouseEvent } from 'react';
import { ExternalLink, Eye, Flame, Play } from 'lucide-react';
import {
  formatRelativeTime,
  getCreatorPlatformEntries,
  resolvePrimaryPlatform,
  type VaultRepository,
} from '../services/vaultRepository';
import { DOMAIN_META, type CreatorProfile, type PlatformFilter } from '../types/vault';
import {
  ActivityDot,
  BannerWatermark,
  CreatorAvatar,
  EntityBadge,
  FollowerPill,
  getCreatorRingRgbVar,
  getCreatorRingVar,
  getPrimaryGradient,
  PlatformBadges,
  TierBadge,
} from './AvatarBadge';

interface CreatorCardProps {
  creator: CreatorProfile;
  repo: VaultRepository;
  compact?: boolean;
  activePlatform?: PlatformFilter;
  onOpenDrawer: (creator: CreatorProfile) => void;
}

export function CreatorCard({
  creator,
  repo,
  compact = false,
  activePlatform = 'all',
  onOpenDrawer,
}: CreatorCardProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [extractedRgb, setExtractedRgb] = useState<string | null>(null);
  const insights = repo.getInsightsByCreatorId(creator.id);
  const latestInsight = insights[0];
  const activity = repo.getCreatorActivity(creator);
  const platformEntries = getCreatorPlatformEntries(creator);
  const primaryPlatform = resolvePrimaryPlatform(creator, activePlatform);
  const secondaryPlatforms = primaryPlatform
    ? platformEntries.filter((entry) => entry.platform !== primaryPlatform.platform)
    : [];
  const isNew = repo.hasRecentInsight(creator.id, 48);
  const isArchived = creator.status === 'archived';
  const showBannerImg = Boolean(creator.banner) && !bannerFailed;
  const ringColor = extractedRgb ? `rgb(${extractedRgb})` : getCreatorRingVar(creator.id);
  const ringRgb = extractedRgb ?? getCreatorRingRgbVar(creator.id);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <article
      onClick={() => onOpenDrawer(creator)}
      onMouseMove={handleMouseMove}
      style={
        {
          '--card-accent': ringColor,
          '--card-accent-rgb': ringRgb,
        } as CSSProperties
      }
      className={`vault-card spotlight-interactive animate-fade-up group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] ${
        isArchived ? 'archived-grayscale' : ''
      }`}
    >
      {/* 跟随鼠标的整卡主题色径向晕染层 */}
      <div className="card-ambient-glow" aria-hidden="true" />

      {/* 顶部真实主页背景板 */}
      <div
        className={`banner-surface relative z-[2] w-full transition-[filter] duration-300 ${
          compact ? 'h-20 sm:h-22' : 'h-24 sm:h-30'
        }`}
        style={{ background: getPrimaryGradient(creator) }}
      >
        {showBannerImg && (
          <>
            <img
              src={creator.banner}
              alt={`${creator.name} 主页背景板`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-black/5 to-black/20" />
          </>
        )}
        <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5">
          <PlatformBadges creator={creator} variant="banner" />
          <div className="flex items-center gap-1.5">
            {isArchived ? (
              <span className="rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                已停更归档
              </span>
            ) : isNew ? (
              <span
                title={`近 48 小时有新收录动态 · ${formatRelativeTime(activity.lastActiveAt)}`}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white shadow-sm backdrop-blur-sm"
              >
                <span className="live-pulse h-1.5 w-1.5 rounded-full bg-white" />
                NEW
              </span>
            ) : (
              <ActivityDot
                level={activity.level}
                label={activity.label}
                variant="banner"
                onImage={showBannerImg}
                tooltip={`${activity.label} · 最近活跃 ${formatRelativeTime(activity.lastActiveAt)}`}
              />
            )}
          </div>
        </div>
        {!compact && !showBannerImg && <BannerWatermark creator={creator} />}
      </div>

      {/* 卡片主体：z-[2] 置于双层鼠标跟随光斑上方，保持文字通透不发白 */}
      <div className="relative z-[2] flex flex-1 flex-col px-4 pt-0 pb-4 sm:px-5 sm:pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="relative z-10 -mt-7">
            <CreatorAvatar
              creator={creator}
              size="md"
              accentRgbOverride={extractedRgb}
              onAccentExtracted={setExtractedRgb}
            />
          </div>
          <div className="flex items-center gap-1.5 pt-3.5">
            <EntityBadge creator={creator} />
            <TierBadge creator={creator} />
          </div>
        </div>

        {/* 名称与账号 + 关注者胶囊 */}
        <div className="mt-3.5">
          <h3 className="font-editorial truncate text-[19px] font-semibold tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
            {creator.name}
          </h3>
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 flex flex-wrap items-center gap-2"
          >
            {primaryPlatform && (
              <>
                <a
                  href={primaryPlatform.account.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`${
                    primaryPlatform.platform === 'jike' ? '' : 'font-mono-tabular'
                  } text-xs font-medium text-[var(--accent-primary)] underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-current`}
                >
                  {primaryPlatform.platform === 'jike'
                    ? `即刻 · ${primaryPlatform.account.handle}`
                    : primaryPlatform.account.handle}
                </a>
                <FollowerPill
                  label={primaryPlatform.account.followersLabel}
                  platform={primaryPlatform.platform}
                  showPlatformPrefix={platformEntries.length >= 2}
                />
              </>
            )}
            {secondaryPlatforms.length === 1 && (
              <span className="text-[11px] text-[var(--text-muted)]">
                {secondaryPlatforms[0].platform === 'x'
                  ? `X：${secondaryPlatforms[0].account.handle}`
                  : secondaryPlatforms[0].platform === 'jike'
                    ? `即刻：${secondaryPlatforms[0].account.handle}`
                    : secondaryPlatforms[0].platform === 'youtube'
                      ? `YT：${secondaryPlatforms[0].account.handle}`
                      : `博客：${secondaryPlatforms[0].account.handle}`}
              </span>
            )}
            {secondaryPlatforms.length > 1 && (
              <span className="text-[11px] text-[var(--text-muted)]">
                +{secondaryPlatforms.length} 个平台
              </span>
            )}
          </div>
        </div>

        {/* 简介正文（自然通透排版，不再套灰框） */}
        <p
          className={`mt-3.5 text-[13px] leading-[1.68] text-[var(--text-secondary)] ${
            compact ? 'line-clamp-2' : 'line-clamp-3'
          }`}
        >
          {compact ? creator.curatorNote : creator.curatorNote}
        </p>

        {/* 极简领域胶囊（与底部分割线留出充足呼吸间距） */}
        <div className={`mt-3.5 flex flex-wrap items-center gap-1.5 ${latestInsight && !compact ? '' : 'mb-4'}`}>
          {creator.domains.slice(0, 2).map((d) => (
            <span
              key={d}
              className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
            >
              {DOMAIN_META[d].shortLabel}
            </span>
          ))}
        </div>

        {/* 轻盈单行最新干货提示 */}
        {latestInsight && !compact && (
          <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-[11px]">
            {latestInsight.platform === 'youtube' ? (
              <Play className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            ) : (
              <Flame className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
            )}
            <span className="min-w-0 flex-1 truncate font-medium text-[var(--text-primary)]">
              {latestInsight.title}
            </span>
            <span className="shrink-0 font-mono-tabular text-[10px] text-[var(--text-muted)]">
              {formatRelativeTime(latestInsight.publishedAt)}
            </span>
          </div>
        )}
      </div>

      {/* 底部独立通栏操作区（对照原版：独立浅底 + 顶部分隔线 + 随卡主题色胶囊按钮） */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-[2] mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] ${
          compact ? 'px-4 py-2.5' : 'px-4 py-3 sm:px-5'
        }`}
        style={{ background: 'var(--bg-card-footer)' }}
      >
        <button
          type="button"
          onClick={() => onOpenDrawer(creator)}
          className="btn-inspect-profile cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>博主档案</span>
        </button>

        <div className="flex items-center gap-1.5">
          {(
            [
              creator.platforms.x
                ? { label: isArchived ? '原主页' : '访问 X', url: creator.platforms.x.url }
                : null,
              creator.platforms.youtube
                ? { label: '访问 YouTube', url: creator.platforms.youtube.url }
                : null,
              creator.platforms.jike
                ? { label: '访问即刻', url: creator.platforms.jike.url }
                : null,
              creator.platforms.blog
                ? { label: '访问官网', url: creator.platforms.blog.url }
                : null,
            ].filter(Boolean) as { label: string; url: string }[]
          )
            .slice(0, 2)
            .map((btn) => (
              <a
                key={btn.label}
                href={btn.url}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <span>{btn.label}</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            ))}
        </div>
      </div>
    </article>
  );
}
