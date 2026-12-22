import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Flame, RotateCcw } from 'lucide-react';
import { CollectionsView } from './components/CollectionsView';
import { CreatorCard } from './components/CreatorCard';
import { CreatorDrawer } from './components/CreatorDrawer';
import { CreatorListRow } from './components/CreatorListRow';
import { FilterToolbar } from './components/FilterToolbar';
import { Footer } from './components/Footer';
import { GachaModal } from './components/GachaModal';
import { Header } from './components/Header';
import { HeroSpotlight } from './components/HeroSpotlight';
import { InsightFeed } from './components/InsightFeed';
import { TodayBriefing } from './components/TodayBriefing';
import { AgentGuideModal } from './components/AgentGuideModal';
import { Toast } from './components/Toast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useVaultFilter } from './hooks/useVaultFilter';
import { defaultRepository } from './services/vaultRepository';
import type { CreatorProfile, CuratedInsight, MainTab, ViewMode } from './types/vault';

const PAGE_SIZE = 12;

export function App() {
  const repo = defaultRepository;
  const stats = useMemo(() => repo.getStats(), [repo]);
  const filter = useVaultFilter(repo);

  const [mainTab, setMainTab] = useState<MainTab>('gallery');
  const [viewMode, setViewMode] = useState<ViewMode>('masonry');
  const [theme, setTheme] = useState<'oled' | 'light'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('ai-vault-theme');
    return saved === 'oled' ? 'oled' : 'light';
  });

  const [spotlight, setSpotlight] = useState<CreatorProfile>(() =>
    repo.getActiveCreators()[0] ?? repo.getAllCreators()[0]
  );
  const [selectedCreator, setSelectedCreator] = useState<CreatorProfile | null>(null);
  const [highlightedInsightId, setHighlightedInsightId] = useState<string | null>(null);
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);
  const [gachaOpen, setGachaOpen] = useState(false);
  const [gachaRollCount, setGachaRollCount] = useState(0);
  const [museGuideOpen, setMuseGuideOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('ai-vault-theme', theme);
  }, [theme]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filter.query, filter.platform, filter.entityType, filter.tier, filter.domain, filter.sortBy]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mainTab !== 'gallery') return;
    const node = loadMoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filter.creators.length));
        }
      },
      { rootMargin: '160px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mainTab, filter.creators.length]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'oled' ? 'light' : 'oled';
      notify(next === 'oled' ? '已切换至 纯黑极简 (OLED) 模式' : '已切换至 清爽浅色 模式');
      return next;
    });
  }, [notify]);

  const handleTriggerGacha = useCallback(() => {
    setGachaOpen(true);
    setGachaRollCount((c) => c + 1);
  }, []);

  useKeyboardShortcuts({
    onFocusSearch: () => searchInputRef.current?.focus(),
    onTriggerGacha: handleTriggerGacha,
    onChangeView: (v) => {
      setMainTab('gallery');
      setViewMode(v);
    },
    onToggleTheme: handleToggleTheme,
    onEscape: () => {
      if (gachaOpen) setGachaOpen(false);
      else if (museGuideOpen) setMuseGuideOpen(false);
      else if (selectedCreator) setSelectedCreator(null);
    },
  });

  const handleMainTabChange = (nextTab: MainTab) => {
    setMainTab(nextTab);
    if (nextTab === 'collections') {
      setActiveCollectionId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCollection = (collectionId: string) => {
    setSelectedCreator(null);
    filter.resetFilters();
    setActiveCollectionId(collectionId);
    setMainTab('collections');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTickerInsight = (ins: CuratedInsight) => {
    setMainTab('insights');
    setHighlightedInsightId(ins.id);
    window.setTimeout(() => {
      document
        .getElementById(`insight-${ins.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleOpenTopic = (topicId: string) => {
    setSelectedCreator(null);
    filter.resetFilters();
    setMainTab('insights');
    setHighlightedInsightId(topicId);
    window.setTimeout(() => {
      document
        .getElementById(`topic-${topicId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const visibleCreators = filter.creators.slice(0, visibleCount);
  const hasMoreCreators = visibleCount < filter.creators.length;

  return (
    <div className="min-h-screen">
      <Header
        mainTab={mainTab}
        onMainTabChange={handleMainTabChange}
        recent24hInsights={stats.recent24hInsights}
        collectionsCount={repo.getAllCollections().length}
        query={filter.query}
        onQueryChange={filter.setQuery}
        searchInputRef={searchInputRef}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenGacha={handleTriggerGacha}
        onOpenMuseGuide={() => setMuseGuideOpen(true)}
        onResetHome={() => {
          setMainTab('gallery');
          filter.resetFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {mainTab === 'gallery' && (
        <>
          <HeroSpotlight
            stats={stats}
            spotlight={spotlight}
            spotlightInsightCount={repo.getInsightsByCreatorId(spotlight.id).length}
            onNextSpotlight={() => setSpotlight((prev) => repo.pickRandomActiveCreator(prev.id))}
            onOpenCreator={setSelectedCreator}
          />

          <FilterToolbar
            mainTab="gallery"
            stats={stats}
            platform={filter.platform}
            onPlatformChange={filter.setPlatform}
            entityType={filter.entityType}
            onEntityTypeChange={filter.setEntityType}
            tier={filter.tier}
            onTierChange={filter.setTier}
            domain={filter.domain}
            onDomainChange={filter.setDomain}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortBy={filter.sortBy}
            onSortByChange={filter.setSortBy}
            minScore={filter.minScore}
            onMinScoreChange={filter.setMinScore}
            resultCount={filter.creators.length}
            hasActiveFilters={Boolean(
              filter.query ||
                filter.platform !== 'all' ||
                filter.entityType !== 'all' ||
                filter.tier !== 'all' ||
                filter.domain !== 'all'
            )}
            onResetFilters={filter.resetFilters}
          />
        </>
      )}

      {mainTab === 'insights' && (
        <>
          {/* 情报页专属精简页头（无大 Hero，直入今日速览与多信源圆桌） */}
          <section className="mx-auto max-w-7xl px-4 pt-5 pb-3 sm:px-6 sm:pt-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-primary)]">
                  <Flame className="h-3.5 w-3.5" />
                  <span>CURATED AI INTELLIGENCE</span>
                </div>
                <h1 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
                  高价值情报与多信源热议
                </h1>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  精选 4--5 分高信噪比动态；多位信源讨论同一具体事件时自动聚合成圆桌对比。
                </p>
              </div>
            </div>
          </section>

          <TodayBriefing
            repo={repo}
            activeTopics={stats.activeTopics}
            recent7dInsights={stats.recent7dInsights}
            onOpenAllInsights={() => {
              document
                .getElementById('insights-stream')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onSelectTopic={handleOpenTopic}
            onSelectInsight={handleSelectTickerInsight}
            onOpenCreator={setSelectedCreator}
          />

          <FilterToolbar
            mainTab="insights"
            stats={stats}
            platform={filter.platform}
            onPlatformChange={filter.setPlatform}
            entityType={filter.entityType}
            onEntityTypeChange={filter.setEntityType}
            tier={filter.tier}
            onTierChange={filter.setTier}
            domain={filter.domain}
            onDomainChange={filter.setDomain}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortBy={filter.sortBy}
            onSortByChange={filter.setSortBy}
            minScore={filter.minScore}
            onMinScoreChange={filter.setMinScore}
            resultCount={filter.insights.length}
            hasActiveFilters={Boolean(
              filter.query ||
                filter.platform !== 'all' ||
                filter.entityType !== 'all' ||
                filter.tier !== 'all' ||
                filter.domain !== 'all' ||
                filter.minScore !== 0
            )}
            onResetFilters={filter.resetFilters}
          />
        </>
      )}

      <main className="mt-2">
        {mainTab === 'gallery' ? (
          <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
            {visibleCreators.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-16 text-center">
                <p className="text-sm text-[var(--text-secondary)]">
                  没有找到符合条件的 AI 博主或官方机构。
                </p>
                <button
                  type="button"
                  onClick={filter.resetFilters}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置全部筛选
                </button>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-2.5">
                {visibleCreators.map((creator) => (
                  <CreatorListRow
                    key={creator.id}
                    creator={creator}
                    repo={repo}
                    activePlatform={filter.platform}
                    onOpenDrawer={setSelectedCreator}
                  />
                ))}
              </div>
            ) : (
              <div
                className={
                  viewMode === 'compact'
                    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'
                    : 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'
                }
              >
                {visibleCreators.map((creator) => (
                  <CreatorCard
                    key={creator.id}
                    creator={creator}
                    repo={repo}
                    compact={viewMode === 'compact'}
                    activePlatform={filter.platform}
                    onOpenDrawer={setSelectedCreator}
                  />
                ))}
              </div>
            )}

            {hasMoreCreators && (
              <div ref={loadMoreRef} className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filter.creators.length))
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  加载更多 AI 博主（已展示 {visibleCreators.length} / {filter.creators.length}）
                </button>
              </div>
            )}
          </section>
        ) : mainTab === 'insights' ? (
          <div id="insights-stream">
            <InsightFeed
              repo={repo}
              insights={filter.insights}
              highlightedId={highlightedInsightId}
              onOpenCreator={setSelectedCreator}
            />
          </div>
        ) : (
          <CollectionsView
            repo={repo}
            query={filter.query}
            activeCollectionId={activeCollectionId}
            onActiveCollectionChange={setActiveCollectionId}
            onOpenCreator={setSelectedCreator}
            onNotify={notify}
          />
        )}
      </main>

      <Footer />

      {showBackToTop && (
        <button
          type="button"
          aria-label="回到页面顶部"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-4 bottom-6 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-lg backdrop-blur-md hover:border-[var(--accent-primary)] sm:right-5 sm:bottom-16"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      <CreatorDrawer
        key={selectedCreator?.id ?? 'closed'}
        creator={selectedCreator}
        repo={repo}
        onClose={() => setSelectedCreator(null)}
        onNotify={notify}
        onOpenTopic={handleOpenTopic}
        onOpenCollection={handleOpenCollection}
        onSelectCreator={setSelectedCreator}
      />

      <GachaModal
        open={gachaOpen}
        repo={repo}
        rollTrigger={gachaRollCount}
        onClose={() => setGachaOpen(false)}
        onReroll={() => setGachaRollCount((c) => c + 1)}
        onOpenDrawer={setSelectedCreator}
      />

      <AgentGuideModal
        open={museGuideOpen}
        onClose={() => setMuseGuideOpen(false)}
        onNotify={notify}
      />

      <Toast message={toastMessage} />
    </div>
  );
}

export default App;
