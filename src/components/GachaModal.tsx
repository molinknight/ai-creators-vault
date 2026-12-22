import { useEffect, useState } from 'react';
import { ExternalLink, History, Shuffle, Sparkles, X } from 'lucide-react';
import type { VaultRepository } from '../services/vaultRepository';
import { DOMAIN_META, type CreatorProfile } from '../types/vault';
import { CreatorAvatar, EntityBadge, PlatformBadges, TierBadge } from './AvatarBadge';

interface GachaModalProps {
  open: boolean;
  repo: VaultRepository;
  rollTrigger: number;
  onClose: () => void;
  onReroll: () => void;
  onOpenDrawer: (creator: CreatorProfile) => void;
}

export function GachaModal({
  open,
  repo,
  rollTrigger,
  onClose,
  onReroll,
  onOpenDrawer,
}: GachaModalProps) {
  const [rolling, setRolling] = useState(false);
  const [current, setCurrent] = useState<CreatorProfile>(() =>
    repo.pickRandomActiveCreator()
  );

  useEffect(() => {
    if (!open) return;
    setRolling(true);
    let ticks = 0;
    const totalTicks = 12;
    const timer = window.setInterval(() => {
      ticks += 1;
      setCurrent((prev) => repo.pickRandomActiveCreator(prev.id));
      if (ticks >= totalTicks) {
        window.clearInterval(timer);
        setRolling(false);
      }
    }, 105);

    return () => window.clearInterval(timer);
  }, [open, rollTrigger, repo]);

  if (!open) return null;

  const primaryUrl = current.platforms.x?.url ?? current.platforms.jike?.url ?? '#';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="随机探索 AI 博主"
        className={`relative w-full max-w-md rounded-3xl border bg-[var(--bg-card)] p-6 transition-all ${
          rolling
            ? 'scale-[0.98] border-[var(--border-strong)]'
            : 'gacha-winner scale-100 border-[var(--accent-primary)]/50'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭随机探索"
          className="absolute top-4 right-4 rounded-full bg-[var(--bg-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 px-3 py-1 text-xs font-bold text-[var(--accent-primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          {rolling ? '正在穿梭 AI 档案馆...' : '随机探索命中推荐'}
        </div>

        <div className="mt-5 flex flex-col items-center text-center">
          <CreatorAvatar key={current.id} creator={current} size="lg" />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
              {current.name}
            </h2>
            <EntityBadge creator={current} />
            <TierBadge creator={current} />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <PlatformBadges creator={current} />
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
              {current.platforms.x?.handle ?? `即刻: ${current.platforms.jike?.handle}`}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {current.domains.map((d) => (
              <span
                key={d}
                className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
              >
                {DOMAIN_META[d].label}
              </span>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            {current.curatorNote}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={rolling}
              onClick={() => {
                onClose();
                onOpenDrawer(current);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] disabled:opacity-50"
            >
              <History className="h-3.5 w-3.5 text-sky-400" />
              查看完整档案
            </button>
            <a
              href={primaryUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-cta)] py-2.5 text-xs font-semibold text-[var(--accent-cta-text)] hover:opacity-90"
            >
              直达原主页
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            type="button"
            onClick={onReroll}
            className="gacha-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold"
          >
            <Shuffle className="h-3.5 w-3.5" />
            再抽一次 (按 R)
          </button>
        </div>
      </div>
    </div>
  );
}
