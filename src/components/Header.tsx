import type { RefObject } from 'react';
import {
  Bot,
  Moon,
  Search,
  Shuffle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { MainTab } from '../types/vault';

interface HeaderProps {
  mainTab: MainTab;
  onMainTabChange: (tab: MainTab) => void;
  recent24hInsights: number;
  collectionsCount: number;
  query: string;
  onQueryChange: (val: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  theme: 'oled' | 'light';
  onToggleTheme: () => void;
  onOpenGacha: () => void;
  onOpenMuseGuide: () => void;
  onResetHome: () => void;
}

export function Header({
  mainTab,
  onMainTabChange,
  recent24hInsights,
  collectionsCount,
  query,
  onQueryChange,
  searchInputRef,
  theme,
  onToggleTheme,
  onOpenGacha,
  onOpenMuseGuide,
  onResetHome,
}: HeaderProps) {
  const navItems: {
    key: MainTab;
    label: string;
    badge?: string;
    accentBadge?: boolean;
  }[] = [
    { key: 'gallery', label: '博主画廊' },
    {
      key: 'insights',
      label: '高价值情报',
      badge: recent24hInsights > 0 ? `${recent24hInsights} 新` : undefined,
      accentBadge: true,
    },
    {
      key: 'collections',
      label: '主题清单',
      badge: String(collectionsCount),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
        {/* 左侧：品牌标识 + 无边框清爽文字导航 */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={onResetHome}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-85"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--text-primary)] text-[var(--bg-page)] shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-editorial text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
              AI 博主画廊
            </span>
          </button>

          <nav aria-label="主导航" className="hidden items-center gap-6 lg:flex">
            {navItems.map(({ key, label, badge, accentBadge }) => {
              const active = mainTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onMainTabChange(key)}
                  className={`relative inline-flex cursor-pointer items-center gap-1.5 py-1 text-[13px] whitespace-nowrap transition-colors ${
                    active
                      ? 'font-bold text-[var(--text-primary)]'
                      : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{label}</span>
                  {badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono-tabular text-[10px] leading-none font-bold ${
                        accentBadge
                          ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                  {active && (
                    <span className="absolute right-0 -bottom-[13px] left-0 h-0.5 rounded-full bg-[var(--text-primary)]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 右侧整合区：轻量搜索框 + 极简图标控件 + Agent 接入 */}
        <div className="order-3 flex w-full items-center gap-2 md:order-2 md:w-auto md:flex-1 md:justify-end">
          <div className="relative flex w-full items-center md:max-w-[260px] lg:max-w-[280px]">
            <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="搜索博主、情报或清单..."
              className="w-full rounded-xl border border-transparent bg-[var(--bg-subtle)] py-1.5 pr-8 pl-8.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--border-strong)] focus:bg-[var(--bg-card)] focus:outline-none sm:text-xs sm:leading-5"
            />
            {query ? (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => onQueryChange('')}
                className="absolute right-2 rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2 hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-0.5 font-mono-tabular text-[10px] leading-none text-[var(--text-muted)] sm:inline-flex">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* 右侧图标与 Agent 入口（去边框降噪，释放呼吸空间） */}
        <div className="order-2 flex items-center gap-1 md:order-3">
          <button
            type="button"
            onClick={onOpenGacha}
            title="随机探索一位 AI 信源 (快捷键 R)"
            aria-label="随机探索"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <Shuffle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title="切换暗夜 / 浅色模式 (快捷键 T)"
            aria-label={theme === 'oled' ? '切换至浅色模式' : '切换至暗夜模式'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            {theme === 'oled' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <span className="mx-1 hidden h-4 w-px bg-[var(--border-subtle)] sm:inline-block" />

          <button
            type="button"
            onClick={onOpenMuseGuide}
            title="Personal Agent 通用接入指南"
            aria-label="Personal Agent 接入"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] sm:px-3"
          >
            <Bot className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span className="hidden sm:inline">Agent 接入</span>
          </button>
        </div>

        {/* 移动端 / 平板端清爽 3 等分导航条 */}
        <nav
          aria-label="移动端主导航"
          className="order-4 grid w-full grid-cols-3 gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 lg:hidden"
        >
          {navItems.map(({ key, label, badge, accentBadge }) => {
            const active = mainTab === key;
            return (
              <button
                key={key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onMainTabChange(key)}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{label}</span>
                {badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono-tabular text-[10px] leading-none font-bold ${
                      accentBadge
                        ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
