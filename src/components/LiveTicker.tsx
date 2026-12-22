import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import {
  formatRelativeTime,
  type VaultRepository,
} from '../services/vaultRepository';
import type { CreatorProfile, CuratedInsight } from '../types/vault';
import { CreatorAvatar } from './AvatarBadge';

interface LiveTickerProps {
  repo: VaultRepository;
  latestInsights: CuratedInsight[];
  onSelectInsight: (insight: CuratedInsight) => void;
  onSelectCreator: (creator: CreatorProfile) => void;
}

export function LiveTicker({
  repo,
  latestInsights,
  onSelectInsight,
  onSelectCreator,
}: LiveTickerProps) {
  const [index, setIndex] = useState(0);
  if (latestInsights.length === 0) return null;

  const current = latestInsights[index % latestInsights.length];
  const creator = repo.getCreatorById(current.creatorId);

  const prev = () => setIndex((i) => (i - 1 + latestInsights.length) % latestInsights.length);
  const next = () => setIndex((i) => (i + 1) % latestInsights.length);

  return (
    <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-center justify-between gap-2 sm:contents">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="live-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
              最新高价值快讯
            </span>

            <span className="hidden shrink-0 font-mono-tabular text-[11px] text-[var(--text-muted)] sm:inline">
              {formatRelativeTime(current.publishedAt)}
            </span>

            {creator && (
              <button
                type="button"
                onClick={() => onSelectCreator(creator)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] py-0.5 pr-2.5 pl-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)]"
              >
                <CreatorAvatar creator={creator} size="xs" />
                <span className="max-w-[96px] truncate sm:max-w-none">{creator.name}</span>
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:order-last">
            <button
              type="button"
              onClick={() => onSelectInsight(current)}
              className="hidden items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--bg-subtle-hover)] sm:inline-flex"
            >
              看情报流
              <ArrowRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="上一条快讯"
              onClick={prev}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="下一条快讯"
              onClick={next}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectInsight(current)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {current.score === 5 && (
            <Flame className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
          )}
          <span className="truncate">{current.title}</span>
          <ArrowRight className="ml-auto h-3 w-3 shrink-0 text-[var(--accent-primary)] sm:hidden" />
        </button>
      </div>
    </div>
  );
}
