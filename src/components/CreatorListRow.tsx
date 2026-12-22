import { useState, type CSSProperties } from 'react';
import { ExternalLink, Eye, Flame } from 'lucide-react';
import {
  formatRelativeTime,
  getCreatorPlatformEntries,
  resolvePrimaryPlatform,
  type VaultRepository,
} from '../services/vaultRepository';
import { DOMAIN_META, type CreatorProfile, type PlatformFilter } from '../types/vault';
import {
  ActivityDot,
  CreatorAvatar,
  EntityBadge,
  FollowerPill,
  getCreatorRingRgbVar,
  getCreatorRingVar,
  PlatformBadges,
  TierBadge,
} from './AvatarBadge';

interface CreatorListRowProps {
  creator: CreatorProfile;
  repo: VaultRepository;
  activePlatform?: PlatformFilter;
  onOpenDrawer: (creator: CreatorProfile) => void;
}

export function CreatorListRow({
  creator,
  repo,
  activePlatform = 'all',
  onOpenDrawer,
}: CreatorListRowProps) {
  const [extractedRgb, setExtractedRgb] = useState<string | null>(null);
  const insightsCount = repo.getInsightsByCreatorId(creator.id).length;
  const activity = repo.getCreatorActivity(creator);
  const platformEntries = getCreatorPlatformEntries(creator);
  const primaryPlatform = resolvePrimaryPlatform(creator, activePlatform);
  const otherPlatforms = primaryPlatform
    ? platformEntries.filter((entry) => entry.platform !== primaryPlatform.platform)
    : [];
  const isNew = repo.hasRecentInsight(creator.id, 48);
  const isArchived = creator.status === 'archived';
  const ringColor = extractedRgb ? `rgb(${extractedRgb})` : getCreatorRingVar(creator.id);
  const ringRgb = extractedRgb ?? getCreatorRingRgbVar(creator.id);

  return (
    <div
      onClick={() => onOpenDrawer(creator)}
      style={
        {
          '--card-accent': ringColor,
          '--card-accent-rgb': ringRgb,
        } as CSSProperties
      }
      className={`vault-card flex cursor-pointer flex-col gap-3 rounded-xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${
        isArchived ? 'archived-grayscale' : ''
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <CreatorAvatar
          creator={creator}
          size="sm"
          accentRgbOverride={extractedRgb}
          onAccentExtracted={setExtractedRgb}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-bold text-[var(--text-primary)]">
              {creator.name}
            </span>
            <EntityBadge creator={creator} />
            <TierBadge creator={creator} />
            <PlatformBadges creator={creator} />
            {isNew ? (
              <span
                title={`近 48 小时有新收录动态 · ${formatRelativeTime(activity.lastActiveAt)}`}
                className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-emerald-500"
              >
                NEW
              </span>
            ) : !isArchived ? (
              <ActivityDot
                level={activity.level}
                label={activity.label}
                variant="inline"
                tooltip={`${activity.label} · 最近活跃 ${formatRelativeTime(activity.lastActiveAt)}`}
              />
            ) : null}
            {insightsCount > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-primary)]/12 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                <Flame className="h-3 w-3" />
                {insightsCount} 条精选
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            {primaryPlatform && (
              <>
                <span className="font-mono-tabular text-[var(--accent-primary)]">
                  {primaryPlatform.platform === 'jike'
                    ? `即刻 · ${primaryPlatform.account.handle}`
                    : primaryPlatform.account.handle}
                </span>
                <FollowerPill
                  label={primaryPlatform.account.followersLabel}
                  platform={primaryPlatform.platform}
                  showPlatformPrefix={platformEntries.length >= 2}
                />
              </>
            )}
            {otherPlatforms.map((entry) => (
              <span key={entry.platform}>
                {entry.platform === 'x'
                  ? `X：${entry.account.handle}`
                  : entry.platform === 'jike'
                    ? `即刻：${entry.account.handle}`
                    : entry.platform === 'youtube'
                      ? `YT：${entry.account.handle}`
                      : entry.account.handle}
              </span>
            ))}
            <span>·</span>
            <span>{creator.domains.map((d) => DOMAIN_META[d].shortLabel).join(' / ')}</span>
          </div>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0"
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
          {creator.platforms.x && (
            <a
              href={creator.platforms.x.url}
              target="_blank"
              rel="noreferrer"
              className="btn-visit-primary"
            >
              <span>{isArchived ? '原主页' : '访问 X'}</span>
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
        </div>
      </div>
    </div>
  );
}
