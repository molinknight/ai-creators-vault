import { Bot, Check, Copy, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';

interface MuseGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function MuseGuideModal({ open, onClose, onNotify }: MuseGuideModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ai-creators-vault.pages.dev';

  const musePrompt = `请帮我设置一个定时后台任务，按以下规则监控 AI 博主动态并主动推送给我：

1. 名单真源：每次执行前先读取 ${origin}/api/creators.json，获取最新的推特 (X) 与即刻 AI 博主名单。
2. 推特 (X) 巡检：优先通过免费公开 MCP（https://aihot.news/api/mcp）或 REST API 检索过去 24 小时动态，并结合名单中的重点 X 博主补充检查。
3. 即刻巡检：按名单中的即刻账号定时巡检最新动态。
4. 去重与价值筛选（1-5 分）：先读取 ${origin}/api/insights.json 跳过已收录链接；仅保留 4 分以上高价值内容（新模型/新工具发布、AI 编程实战、开源项目、深度产品复盘），过滤水贴与纯转发。
5. 个人推送：将 4-5 分内容按「【领域】博主名（平台）｜一句话结论｜选题/参考价值｜原文链接」推送给我。
6. 回写画廊上墙：对 4-5 分内容基于原始推文/即刻原帖提炼原创中文摘要，按 CuratedInsight JSON 格式（绑定对应 creatorId）通过 GitHub API 追加写入仓库 src/data/insights.json，触发 Cloudflare Pages 自动发布。`;

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(musePrompt);
    setCopied(true);
    onNotify('已复制 Muse 巡检与回写配置指令');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Muse 推送与自动回写接入说明"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭弹窗"
          className="absolute top-4 right-4 rounded-full bg-[var(--bg-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              Meta Muse 推送与自动回写接入
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              站点负责公开展示与统一名单源，Muse 负责定时巡检、个人推送与回写上墙
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <a
            href="/api/creators.json"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-sky-500/40"
          >
            <span className="font-mono-tabular">/api/creators.json</span>
            <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
          </a>
          <a
            href="/api/insights.json"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-sky-500/40"
          >
            <span className="font-mono-tabular">/api/insights.json</span>
            <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
          </a>
          <a
            href="/rss.xml"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-sky-500/40"
          >
            <span className="font-mono-tabular">/rss.xml</span>
            <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
          </a>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-primary)]">
              一键复制给 Muse 的配置指令
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-cta)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-cta-text)] hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制' : '复制指令'}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 font-mono-tabular text-[11px] leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)]">
            {musePrompt}
          </pre>
        </div>
      </div>
    </div>
  );
}
