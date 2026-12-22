import { useEffect, useState } from 'react';
import { ExternalLink, ShieldAlert, X } from 'lucide-react';
import { XBrandIcon } from './AvatarBadge';

const CURATOR_X_URL = 'https://x.com/MrMervian';

export function Footer() {
  const [takedownOpen, setTakedownOpen] = useState(false);

  useEffect(() => {
    if (!takedownOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTakedownOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [takedownOpen]);

  return (
    <>
      <footer className="mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-primary)]">
              <span className="font-semibold">AI 博主精选画廊 · 跨平台 AI 信源策展档案馆</span>
              <span className="text-[var(--text-muted)]">·</span>
              <a
                href={CURATOR_X_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]"
              >
                <span>策展人 molin</span>
                <XBrandIcon className="h-2.5 w-2.5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                title="供 AI 与个人智能体读取的纯文本协议说明 (/llms.txt)"
                className="hover:text-[var(--text-primary)]"
              >
                智能体说明文档
              </a>
              <span>·</span>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noreferrer"
                title="标准 RSS 订阅源 (/rss.xml)"
                className="hover:text-[var(--text-primary)]"
              >
                RSS 订阅
              </a>
              <span>·</span>
              <button
                type="button"
                onClick={() => setTakedownOpen(true)}
                className="cursor-pointer hover:text-[var(--text-primary)]"
              >
                版权与撤稿
              </button>
            </div>
          </div>

          <p className="mt-3.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
            免责声明：本站仅作 AI 领域公开创作者与机构资料索引、标题导流及原创中文策展简评，不搬运或镜像第三方平台全文及付费内容，所有内容版权归原作者与原始平台所有；外链均直达 X (Twitter)、即刻、YouTube、GitHub 及官方博客原址。权利人如需更正或下架，请点击右侧「版权与撤稿」。
          </p>
        </div>
      </footer>

      {takedownOpen && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setTakedownOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="版权声明与权利人撤稿通道"
            className="animate-modal-in w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-strong)] shadow-2xl"
            style={{ background: 'var(--drawer-bg)' }}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <ShieldAlert className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>版权说明与纠错撤稿</span>
              </div>
              <button
                type="button"
                onClick={() => setTakedownOpen(false)}
                aria-label="关闭版权与撤稿说明"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 px-5 py-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              <p>
                本站仅作公开创作者与机构索引、标题导流及原创中文简评，不存储或分发受保护原文及多媒体资源，所有内容版权归原作者与原始平台所有。
              </p>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3">
                <div className="font-semibold text-[var(--text-primary)]">
                  申请更正信息或移除档案请附带：
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-[var(--text-muted)]">
                  <li>
                    对应信源编号（如{' '}
                    <code className="font-mono-tabular text-[var(--text-primary)]">AI-001</code>
                    ）或档案名称
                  </li>
                  <li>您的原始平台主页链接及简要权利确认</li>
                  <li>具体诉求（信息更正 / 取消 RSS 索引 / 整卡下架）</li>
                </ul>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                核实身份后将在 24 小时内完成修改或彻底移除并重新发布站点。
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setTakedownOpen(false)}
                className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)]"
              >
                关闭
              </button>
              <a
                href={CURATOR_X_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-visit-primary"
              >
                <XBrandIcon className="h-3 w-3" />
                <span>联系策展人 molin</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
