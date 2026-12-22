import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Copy,
  Sparkles,
  Users,
} from 'lucide-react';
import type { VaultRepository } from '../services/vaultRepository';
import type { CreatorProfile, CuratedCollection } from '../types/vault';
import { CreatorAvatar } from './AvatarBadge';
import { CreatorCard } from './CreatorCard';

interface CollectionsViewProps {
  repo: VaultRepository;
  query: string;
  activeCollectionId: string | null;
  onActiveCollectionChange: (id: string | null) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onNotify: (msg: string) => void;
}

export function CollectionsView({
  repo,
  query,
  activeCollectionId,
  onActiveCollectionChange,
  onOpenCreator,
  onNotify,
}: CollectionsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const setActiveCollectionId = onActiveCollectionChange;

  const allCollections = repo.getAllCollections();
  const q = query.trim().toLowerCase();

  const filteredCollections = q
    ? allCollections.filter((col) => {
        const creators = repo.getCreatorsByCollectionId(col.id);
        const haystack = [
          col.title,
          col.subtitle,
          col.scenario,
          col.curatorReason,
          ...col.tags,
          ...creators.map((c) => `${c.name} ${c.platforms.x?.handle ?? ''}`),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
    : allCollections;

  const activeCollection = activeCollectionId
    ? repo.getCollectionById(activeCollectionId) ?? null
    : null;

  const handleCopyCollection = async (col: CuratedCollection) => {
    const md = repo.formatCollectionMarkdown(col);
    await navigator.clipboard?.writeText(md);
    setCopiedId(col.id);
    onNotify(`已复制「${col.title}」Markdown 清单`);
    window.setTimeout(() => setCopiedId((curr) => (curr === col.id ? null : curr)), 2000);
  };

  if (activeCollection) {
    const creators = repo.getCreatorsByCollectionId(activeCollection.id);
    return (
      <section className="mx-auto max-w-7xl px-4 pt-5 pb-12 sm:px-6 sm:pt-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveCollectionId(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回全部主题清单
          </button>

          <button
            type="button"
            onClick={() => handleCopyCollection(activeCollection)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent-cta)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-cta-text)] transition-opacity hover:opacity-90"
          >
            {copiedId === activeCollection.id ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedId === activeCollection.id ? '已复制清单' : '一键复制 Markdown 清单'}
          </button>
        </div>

        <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary)]">
              <BookmarkCheck className="h-3 w-3" />
              {activeCollection.scenario}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-tabular text-xs text-[var(--text-muted)]">
              <Users className="h-3.5 w-3.5" />
              共 {creators.length} 位精选信源
            </span>
          </div>
          <h1 className="font-editorial mt-2.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {activeCollection.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {activeCollection.subtitle}
          </p>
          <div className="mt-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <span className="font-bold text-[var(--text-primary)]">策展入选标准：</span>
            {activeCollection.curatorReason}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator) => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              repo={repo}
              onOpenDrawer={onOpenCreator}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 pb-12 sm:px-6 sm:pt-7">
      {/* 精简页头（无大 Hero，直入主题清单） */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CURATED LISTS BY MOLIN</span>
          </div>
          <h1 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
            策展主题清单
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            按真实使用场景手工打包的高纯度关注合集，省去在全量画廊里大海捞针，支持一键复制 Markdown。
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
          共 {filteredCollections.length} 份专题清单
        </span>
      </div>

      {filteredCollections.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-16 text-center text-sm text-[var(--text-secondary)]">
          当前搜索关键词下暂无匹配的主题清单。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredCollections.map((col) => {
            const creators = repo.getCreatorsByCollectionId(col.id);
            const isCopied = copiedId === col.id;
            return (
              <article
                key={col.id}
                className="vault-card group flex flex-col justify-between rounded-2xl p-5 sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-primary)]">
                      <BookmarkCheck className="h-3 w-3" />
                      {col.scenario}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
                      {creators.length} 位精选
                    </span>
                  </div>

                  <h2
                    onClick={() => setActiveCollectionId(col.id)}
                    className="font-editorial mt-3 cursor-pointer text-xl font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]"
                  >
                    {col.title}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                    {col.subtitle}
                  </p>

                  <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">入选标准：</span>
                    {col.curatorReason}
                  </div>

                  {/* 头像预览条（可点击直接看对应博主档案） */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center -space-x-2">
                      {creators.slice(0, 7).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={`${c.name} · 点击查看档案`}
                          onClick={() => onOpenCreator(c)}
                          className="relative cursor-pointer rounded-full ring-2 ring-[var(--bg-card)] transition-transform hover:z-10 hover:scale-110"
                        >
                          <CreatorAvatar creator={c} size="xs" />
                        </button>
                      ))}
                      {creators.length > 7 && (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-mono-tabular text-[10px] font-bold text-[var(--text-secondary)] ring-2 ring-[var(--bg-card)]">
                          +{creators.length - 7}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {col.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 底部操作栏 */}
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleCopyCollection(col)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {isCopied ? '已复制' : '复制 Markdown'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCollectionId(col.id)}
                    className="btn-visit-primary cursor-pointer"
                  >
                    <span>查看全部 {creators.length} 位</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
