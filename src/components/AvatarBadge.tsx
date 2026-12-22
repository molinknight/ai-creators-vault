import { useState } from 'react';
import { Award, Building2, CheckCircle2, Crown, Flame, Rss, Sprout, User, Users } from 'lucide-react';
import { DOMAIN_META, type ActivityLevel, type CreatorProfile, type PlatformKey } from '../types/vault';

export function getInitials(name: string): string {
  const cleaned = name.replace(/[·•()（）]/g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && /^[A-Za-z]/.test(parts[0])) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function getCreatorRingIndex(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash % 6;
}

export function getCreatorRingVar(id: string): string {
  return `var(--ring-${getCreatorRingIndex(id)})`;
}

export function getCreatorRingRgbVar(id: string): string {
  return `var(--ring-${getCreatorRingIndex(id)}-rgb)`;
}

export function getAvatarGradient(creator: CreatorProfile): string {
  // 邻近色和谐搭配：内圈渐变与外圈描边色相错开 ~30°，既有层次感又绝不撞色
  const gradients = [
    'linear-gradient(135deg, #c26a28 0%, #e09145 100%)', // 配 --ring-0 香槟金
    'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)', // 配 --ring-1 靛紫
    'linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)', // 配 --ring-2 翡翠绿
    'linear-gradient(135deg, #9333ea 0%, #c084fc 100%)', // 配 --ring-3 柔珊瑚粉
    'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)', // 配 --ring-4 雾晴蓝
    'linear-gradient(135deg, #b45309 0%, #d97706 100%)', // 配 --ring-5 暖杏琥珀
  ];
  return gradients[getCreatorRingIndex(creator.id)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return [h * 360, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hn) * 255),
    Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  ];
}

export function extractDominantRgb(img: HTMLImageElement): string | null {
  try {
    const canvas = document.createElement('canvas');
    const size = 16;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    let bestScore = -1;
    let bestR = 0;
    let bestG = 0;
    let bestB = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const l = (max + min) / 510;
      if (l < 0.14 || l > 0.88) continue;
      const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
      const score = sat * (1 - Math.abs(l - 0.52));
      if (score > bestScore) {
        bestScore = score;
        bestR = r;
        bestG = g;
        bestB = b;
      }
    }

    if (bestScore < 0.14) return null;
    // 邻近色和谐算法：将主色色相顺时针旋转 +28°，并校准饱和度与明度，避免同色单调或撞色刺眼
    const [h, s, l] = rgbToHsl(bestR, bestG, bestB);
    const harmoniousS = Math.min(0.74, Math.max(0.45, s));
    const harmoniousL = Math.min(0.58, Math.max(0.42, l));
    const [hr, hg, hb] = hslToRgb(h + 28, harmoniousS, harmoniousL);
    return `${hr}, ${hg}, ${hb}`;
  } catch {
    return null;
  }
}

export function getPrimaryGradient(creator: CreatorProfile): string {
  if (creator.entityType === 'organization') {
    return 'var(--banner-org)';
  }
  const varMap: Record<string, string> = {
    'llm-research': 'var(--banner-llm)',
    'ai-coding': 'var(--banner-coding)',
    'indie-product': 'var(--banner-product)',
    'ai-media': 'var(--banner-media)',
    'tools-agent': 'var(--banner-agent)',
    'ai-business': 'var(--banner-business)',
  };
  return varMap[creator.domains[0]] ?? 'var(--banner-llm)';
}

export function resolveAvatarUrl(creator: CreatorProfile): string | undefined {
  if (creator.avatar) return creator.avatar;
  if (creator.platforms.x?.handle) {
    const cleanHandle = creator.platforms.x.handle.replace(/^@/, '');
    return `https://unavatar.io/x/${encodeURIComponent(cleanHandle)}?fallback=false`;
  }
  return undefined;
}

export function CreatorAvatar({
  creator,
  size = 'md',
  accentRgbOverride,
  onAccentExtracted,
}: {
  creator: CreatorProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  accentRgbOverride?: string | null;
  onAccentExtracted?: (rgb: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [localRgb, setLocalRgb] = useState<string | null>(null);
  const avatarUrl = resolveAvatarUrl(creator);
  const showImage = Boolean(avatarUrl) && !imgFailed;
  const effectiveRgb = accentRgbOverride ?? localRgb;
  const ringColor = effectiveRgb ? `rgb(${effectiveRgb})` : getCreatorRingVar(creator.id);
  const ringRgb = effectiveRgb ?? getCreatorRingRgbVar(creator.id);

  const sizeClass = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-13 w-13 text-sm',
    lg: 'h-16 w-16 text-lg',
  }[size];

  const showRing = size !== 'xs';

  return (
    <div className="avatar-ring-wrap relative inline-flex shrink-0">
      {/* 外层彩色描边环 + 内层卡片底色留白 */}
      <div
        className={`relative rounded-full transition-shadow duration-300 ${
          showRing ? 'p-[2px]' : ''
        }`}
        style={
          showRing
            ? {
                boxShadow: `0 0 0 2px ${ringColor}, 0 4px 14px -2px rgba(${ringRgb}, 0.35)`,
                backgroundColor: 'var(--bg-card)',
              }
            : undefined
        }
      >
        {showImage ? (
          <img
            src={avatarUrl}
            alt={creator.name}
            loading="lazy"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const rgb = extractDominantRgb(e.currentTarget);
              if (rgb) {
                setLocalRgb(rgb);
                onAccentExtracted?.(rgb);
              }
            }}
            onError={() => setImgFailed(true)}
            className={`${sizeClass} block rounded-full bg-[var(--bg-subtle)] object-cover`}
          />
        ) : (
          <div
            className={`${sizeClass} flex items-center justify-center rounded-full font-bold text-white select-none`}
            style={{ background: getAvatarGradient(creator) }}
          >
            {getInitials(creator.name)}
          </div>
        )}
      </div>

      {creator.platforms.x?.verified && size !== 'xs' && (
        <span
          title="官方认证 / 蓝标"
          className="absolute -right-0.5 -bottom-0.5 z-10 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-sky-500 text-white ring-2 ring-[var(--bg-card)]"
        >
          <CheckCircle2 className="h-3 w-3" />
        </span>
      )}
    </div>
  );
}

export function EntityBadge({ creator }: { creator: CreatorProfile }) {
  const isOrg = creator.entityType === 'organization';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
      style={{
        backgroundColor: 'var(--badge-entity-bg)',
        borderColor: 'var(--badge-entity-border)',
        color: 'var(--badge-entity-text)',
      }}
    >
      {isOrg ? <Building2 className="h-3 w-3" /> : <User className="h-3 w-3" />}
      {isOrg ? '官方机构' : '个人博主'}
    </span>
  );
}

export function TierBadge({ creator }: { creator: CreatorProfile }) {
  if (creator.tier === 'top') {
    return (
      <span
        title="头部标杆：单平台粉丝 ≥ 10 万或行业标杆核心账号"
        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
        style={{
          background: 'var(--tier-top-bg)',
          borderColor: 'var(--tier-top-border)',
          color: 'var(--tier-top-text)',
          boxShadow: 'var(--tier-top-shadow)',
        }}
      >
        <Crown className="h-3 w-3" />
        头部
      </span>
    );
  }
  if (creator.tier === 'featured') {
    return (
      <span
        title="垂类精选：3万--10万粉或成熟高口碑产品/社群主理人"
        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
        style={{
          backgroundColor: 'var(--tier-featured-bg)',
          borderColor: 'var(--tier-featured-border)',
          color: 'var(--tier-featured-text)',
        }}
      >
        <Award className="h-3 w-3" />
        精选
      </span>
    );
  }
  if (creator.tier === 'rising') {
    return (
      <span
        title="一线实战：1万--3万粉，跑通真实商业闭环或高频实战复盘"
        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
        style={{
          backgroundColor: 'var(--tier-rising-bg)',
          borderColor: 'var(--tier-rising-border)',
          color: 'var(--tier-rising-text)',
        }}
      >
        <Flame className="h-3 w-3" />
        实战
      </span>
    );
  }
  return (
    <span
      title="素人宝藏：1万粉以下但极其接地气、持续输出真实一线经验的宝藏博主"
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
      style={{
        backgroundColor: 'var(--tier-grassroots-bg)',
        borderColor: 'var(--tier-grassroots-border)',
        color: 'var(--tier-grassroots-text)',
      }}
    >
      <Sprout className="h-3 w-3" />
      素人宝藏
    </span>
  );
}

export function XBrandIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function JikeBrandIcon({
  className = 'h-3.5 w-3.5',
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  if (monochrome) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M14.2 7.2v6.5c0 2.05-1.35 3.3-3.4 3.3-1.25 0-2.25-.5-2.85-1.35"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#FFE411" stroke="rgba(15,23,42,0.12)" strokeWidth="1" />
      <path
        d="M14.7 6.5v7.4c0 2.35-1.55 3.85-3.95 3.85-1.55 0-2.8-.65-3.45-1.75l1.85-1.3c.35.55.9.9 1.55.9 1 0 1.6-.65 1.6-1.85V6.5h2.4z"
        fill="#0F172A"
      />
    </svg>
  );
}

export function YouTubeBrandIcon({
  className = 'h-3.5 w-3.5',
  monochrome = false,
}: {
  className?: string;
  monochrome?: boolean;
}) {
  if (monochrome) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <rect
          x="2.5"
          y="5"
          width="19"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M10 9.2l5 2.8-5 2.8V9.2z" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"
        fill="#FFFFFF"
      />
      <path d="M9.75 15.02V8.98L15.45 12l-5.7 3.02z" fill="#E62117" />
    </svg>
  );
}

export function BlogBrandIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return <Rss className={className} />;
}

export function GitHubBrandIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function ActivityDot({
  level,
  label,
  variant = 'inline',
  onImage = false,
  tooltip,
}: {
  level: ActivityLevel;
  label: string;
  variant?: 'banner' | 'inline';
  onImage?: boolean;
  tooltip?: string;
}) {
  const displayLabel = level === 'quiet' ? '低频' : label;

  if (variant === 'banner') {
    const pillClass = onImage
      ? level === 'high'
        ? 'border-white/25 bg-slate-950/80 text-white font-semibold shadow-sm'
        : level === 'steady'
          ? 'border-white/25 bg-slate-950/78 text-white/95 font-medium shadow-sm'
          : 'border-white/20 bg-slate-950/72 text-white/80 font-medium shadow-sm'
      : level === 'high'
        ? 'border-[var(--border-strong)]/80 bg-[var(--bg-card)]/95 text-[var(--text-primary)] font-semibold shadow-xs'
        : level === 'steady'
          ? 'border-[var(--border-strong)]/80 bg-[var(--bg-card)]/95 text-[var(--text-primary)] font-medium shadow-xs'
          : 'border-[var(--border-subtle)] bg-[var(--bg-card)]/85 text-[var(--text-secondary)] font-medium';

    const dotClass =
      level === 'high'
        ? onImage
          ? 'bg-emerald-400'
          : 'bg-emerald-500'
        : level === 'steady'
          ? onImage
            ? 'bg-sky-400'
            : 'bg-sky-500'
          : '';

    return (
      <span
        title={tooltip ?? `账号活跃度：${label}`}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] backdrop-blur-md ${pillClass}`}
      >
        {dotClass && <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />}
        <span>{displayLabel}</span>
      </span>
    );
  }

  const dotColor =
    level === 'high'
      ? 'bg-emerald-500'
      : level === 'steady'
        ? 'bg-sky-500'
        : '';

  return (
    <span
      title={tooltip ?? `账号活跃度：${label}`}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
    >
      {dotColor && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      <span>{displayLabel}</span>
    </span>
  );
}

export function PlatformBadges({
  creator,
  variant = 'inline',
}: {
  creator: CreatorProfile;
  variant?: 'banner' | 'inline';
}) {
  const hasX = Boolean(creator.platforms.x);
  const hasJike = Boolean(creator.platforms.jike);
  const hasYoutube = Boolean(creator.platforms.youtube);
  const hasBlog = Boolean(creator.platforms.blog);

  if (variant === 'banner') {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {hasX && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-slate-900/85 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm backdrop-blur-md">
            <XBrandIcon className="h-2.5 w-2.5" />
            <span>推特</span>
          </span>
        )}
        {hasJike && (
          <span className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#FFE411] px-2.5 py-0.5 text-[11px] font-extrabold text-slate-950 shadow-sm">
            <JikeBrandIcon className="h-3.5 w-3.5" />
            <span>即刻</span>
          </span>
        )}
        {hasYoutube && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#E62117] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            <YouTubeBrandIcon className="h-3.5 w-3.5" />
            <span>YouTube</span>
          </span>
        )}
        {hasBlog && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-[#EA580C] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            <Rss className="h-3 w-3" />
            <span>博客</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {hasX && (
        <span className="inline-flex items-center gap-1 rounded-md border border-slate-500/25 bg-slate-900/90 px-2 py-0.5 text-[10px] font-bold text-white">
          <XBrandIcon className="h-2.5 w-2.5" />
          <span>推特</span>
        </span>
      )}
      {hasJike && (
        <span className="inline-flex items-center gap-1 rounded-md border border-yellow-500/40 bg-[#FFE411] px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
          <JikeBrandIcon className="h-3 w-3" />
          <span>即刻</span>
        </span>
      )}
      {hasYoutube && (
        <span className="inline-flex items-center gap-1 rounded-md border border-red-600/30 bg-[#E62117] px-2 py-0.5 text-[10px] font-bold text-white">
          <YouTubeBrandIcon className="h-3 w-3" />
          <span>YouTube</span>
        </span>
      )}
      {hasBlog && (
        <span className="inline-flex items-center gap-1 rounded-md border border-orange-600/30 bg-[#EA580C] px-2 py-0.5 text-[10px] font-bold text-white">
          <Rss className="h-2.5 w-2.5" />
          <span>博客</span>
        </span>
      )}
    </div>
  );
}

const FOLLOWER_PLATFORM_PREFIX: Record<PlatformKey, string> = {
  x: 'X',
  jike: '即刻',
  youtube: 'YouTube',
  blog: '博客',
};

export function FollowerPill({
  label,
  platform,
  showPlatformPrefix = false,
}: {
  label?: string;
  platform?: PlatformKey;
  showPlatformPrefix?: boolean;
}) {
  if (!label) return null;
  const isBlog = platform === 'blog';
  const cleanLabel = isBlog
    ? label
    : label.replace(/\s*(即刻关注|关注者|订阅者|订阅|关注)$/, '').trim();
  const prefix = showPlatformPrefix && platform ? FOLLOWER_PLATFORM_PREFIX[platform] : '';
  const suffix = isBlog
    ? ''
    : platform === 'youtube'
      ? '订阅'
      : platform === 'jike'
        ? showPlatformPrefix
          ? '关注'
          : '即刻关注'
        : '关注者';

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-[var(--text-primary)]">
      {isBlog ? (
        <Rss className="h-3 w-3 text-[var(--text-muted)]" />
      ) : (
        <Users className="h-3 w-3 text-[var(--text-muted)]" />
      )}
      {prefix && (
        <span className="font-sans font-medium text-[var(--text-muted)]">{prefix}</span>
      )}
      <span className={isBlog ? 'font-sans font-medium text-[var(--text-secondary)]' : ''}>
        {cleanLabel}
      </span>
      {suffix && <span className="font-sans font-normal text-[var(--text-muted)]">{suffix}</span>}
    </span>
  );
}

export function BannerWatermark({ creator }: { creator: CreatorProfile }) {
  const domainLabel = DOMAIN_META[creator.domains[0]]?.shortLabel ?? 'AI';
  return (
    <span className="pointer-events-none absolute right-3 bottom-2 font-mono-tabular text-[11px] font-bold tracking-widest text-[var(--text-primary)] opacity-20 select-none">
      {creator.id} · {domainLabel}
    </span>
  );
}
