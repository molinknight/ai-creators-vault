import { useState, type CSSProperties, type MouseEvent } from 'react';
import { Flame, Layers, RefreshCw, Star, Users } from 'lucide-react';
import type { VaultStats } from '../services/vaultRepository';
import type { CreatorProfile } from '../types/vault';
import {
  CreatorAvatar,
  EntityBadge,
  getCreatorRingRgbVar,
  getCreatorRingVar,
  TierBadge,
  XBrandIcon,
} from './AvatarBadge';

interface HeroSpotlightProps {
  stats: VaultStats;
  spotlight: CreatorProfile;
  spotlightInsightCount: number;
  onNextSpotlight: () => void;
  onOpenCreator: (creator: CreatorProfile) => void;
}

export function HeroSpotlight({
  stats,
  spotlight,
  onNextSpotlight,
  onOpenCreator,
}: HeroSpotlightProps) {
  const [spinCount, setSpinCount] = useState(0);
  const [spotlightRgb, setSpotlightRgb] = useState<string | null>(null);
  const [tiltTransform, setTiltTransform] = useState<string>('');
  const handleText =
    spotlight.platforms.x?.handle ??
    (spotlight.platforms.jike ? `即刻 · ${spotlight.platforms.jike.handle}` : '');
  const followersText =
    spotlight.platforms.x?.followersLabel ?? spotlight.platforms.jike?.followersLabel;

  const ringColor = spotlightRgb ? `rgb(${spotlightRgb})` : getCreatorRingVar(spotlight.id);
  const ringRgb = spotlightRgb ?? getCreatorRingRgbVar(spotlight.id);

  const handleNext = () => {
    setSpinCount((c) => c + 1);
    setSpotlightRgb(null);
    onNextSpotlight();
  };

  const handleSpotlightMove = (e: MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
    const rotateY = (x / rect.width - 0.5) * 6;
    const rotateX = (y / rect.height - 0.5) * -6;
    setTiltTransform(
      `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`
    );
  };

  const handleSpotlightLeave = () => {
    setTiltTransform('');
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-3 pb-2.5 sm:px-6 sm:pt-5 sm:pb-3">
      <div className="hero-stage rounded-2xl p-4 sm:rounded-[26px] sm:p-6 lg:p-7">
        <div className="relative z-10 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12 lg:items-center">
        {/* 左侧：紧凑排版 + 主标题色彩渐变 + 策展人 molin + 3 列有效信号 KPI */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold tracking-[0.18em] text-[var(--accent-secondary)]">
            <Star className="star-twinkle h-3.5 w-3.5" />
            <span>CURATED AI DISCOVERY VAULT</span>
          </div>

          <h1 className="font-editorial hero-title-gradient mt-2 text-2xl font-bold tracking-tight sm:text-[36px] sm:leading-[1.18]">
            AI 博主精选画廊
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            高纯度 AI 信源策展 · 多信源同事件聚合 · 帮产品人与创作者判断该关注谁、今天看什么
          </p>

          {/* 策展人胶囊（可点击直达策展人 X 主页） */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <a
              href="https://x.com/MrMervian"
              target="_blank"
              rel="noreferrer"
              title="访问策展人 molin 的 X 主页 (@MrMervian)"
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs shadow-2xs transition-colors hover:border-[var(--accent-primary)]/45"
            >
              <span className="text-[var(--text-muted)]">策展人</span>
              <span className="h-3 w-px bg-[var(--border-subtle)]" />
              <span className="font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                molin
              </span>
              <XBrandIcon className="h-3 w-3 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-primary)]" />
            </a>
          </div>

          {/* 一体化通栏 3 列有效信号 KPI 卡片（替代虚荣粉丝指标） */}
          <div className="kpi-shimmer-card mt-3.5 grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2.5 shadow-sm sm:mt-4 sm:py-3.5">
            <div className="flex items-center justify-center gap-3 px-2 text-center sm:px-5 sm:text-left">
              <Users className="hidden h-4.5 w-4.5 shrink-0 text-[var(--text-muted)] sm:block" />
              <div>
                <div className="font-mono-tabular text-lg font-extrabold text-[var(--text-primary)] sm:text-2xl">
                  {stats.activeCreators}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">活跃信源</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-2 text-center sm:px-5 sm:text-left">
              <Flame className="hidden h-4.5 w-4.5 shrink-0 text-[var(--accent-secondary)] sm:block" />
              <div>
                <div className="font-mono-tabular text-lg font-extrabold text-[var(--text-primary)] sm:text-2xl">
                  {stats.recent7dInsights}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">近 7 日精选</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 px-2 text-center sm:px-5 sm:text-left">
              <Layers className="hidden h-4.5 w-4.5 shrink-0 text-[var(--accent-primary)] sm:block" />
              <div>
                <div className="font-mono-tabular text-lg font-extrabold text-[var(--text-primary)] sm:text-2xl">
                  {stats.activeTopics}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">多信源热议</div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：留白呼吸感「今日推荐信源 Spotlight」独立卡片 */}
        <div className="lg:col-span-5">
          <div
            onMouseMove={handleSpotlightMove}
            onMouseLeave={handleSpotlightLeave}
            style={
              {
                '--card-accent': ringColor,
                '--card-accent-rgb': ringRgb,
                transform: tiltTransform || undefined,
              } as CSSProperties
            }
            className="vault-card spotlight-interactive group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:rounded-3xl sm:p-5"
          >
            <div className="card-ambient-glow" aria-hidden="true" />
            <div className="relative z-[2]">
              <span className="spotlight-pill inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-secondary)]/30 bg-[var(--accent-secondary)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-secondary)]">
                <Star className="star-twinkle h-3.5 w-3.5" />
                今日推荐信源 · Spotlight
              </span>

              <div
                key={spotlight.id}
                onClick={() => onOpenCreator(spotlight)}
                className="animate-fade-up mt-4 flex cursor-pointer items-start gap-3.5"
              >
                <CreatorAvatar
                  key={spotlight.id}
                  creator={spotlight}
                  size="lg"
                  accentRgbOverride={spotlightRgb}
                  onAccentExtracted={setSpotlightRgb}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-editorial truncate text-xl font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]">
                      {spotlight.name}
                    </h2>
                    <EntityBadge creator={spotlight} />
                    <TierBadge creator={spotlight} />
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-tabular text-xs">
                    {handleText && (
                      <span className="font-medium text-[var(--accent-primary)]">
                        {handleText}
                      </span>
                    )}
                    {followersText && (
                      <span className="text-[var(--text-muted)]">· {followersText} 关注</span>
                    )}
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {spotlight.curatorNote}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-[2] mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-95"
              >
                <RefreshCw
                  className="h-3.5 w-3.5 transition-transform duration-500"
                  style={{ transform: `rotate(${spinCount * 180}deg)` }}
                />
                换一位推荐
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
