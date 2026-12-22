import { Bot, Check, Copy, ExternalLink, FileCode2, MessageSquare, Workflow, X } from 'lucide-react';
import { useState } from 'react';

interface AgentGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type GuideMode = 'chat-pa' | 'workflow' | 'cli';

export function AgentGuideModal({ open, onClose, onNotify }: AgentGuideModalProps) {
  const [mode, setMode] = useState<GuideMode>('chat-pa');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ai-creators-vault.pages.dev';

  const templates: Record<GuideMode, { label: string; desc: string; content: string }> = {
    'chat-pa': {
      label: '对话式 PA（Muse / 小豆等）',
      desc: '直接复制给 Meta Muse、小豆或任意支持定时任务与联网的 Personal Agent',
      content: `请帮我设置一个定时后台任务（每 2 小时运行一次），监控我的 AI 博主名单并完成「个人推送 + 回写画廊」：

1. 读取协议与最新名单：先读取 ${origin}/llms.txt 了解数据结构，再拉取 ${origin}/api/creators.json 获取最新多平台 AI 信源名单（覆盖推特、即刻、YouTube 与官方博客 RSS）。
2. 去重检查：读取 ${origin}/api/insights.json，凡 sourceUrl 已收录的内容直接跳过。
3. 多信源双轨巡检：
   - 推特 (X)：可通过免费开源 FxTwitter RSS（https://fxtwitter.com/<用户名>/feed.xml?count=5，公共实例注意慢速分批防限流）与名单中重点 X 博主交叉巡检。
   - YouTube / 官网博客 / 即刻：直接拉取名单内置的标准 rssUrl（仅读标题/时间/原链，不搬运全文）与即刻主页。
4. 价值打分（1-5 分）与筛选规则：只保留 4-5 分高价值内容，重点捕捉「互动远超账号日常均值的超额爆款」；同一事件多人讨论时优先追溯最初一手源头，过滤水贴与纯转发。
5. 节奏与个人推送：日常将 4-5 分内容按「【领域｜分值】博主名（平台）｜一句话结论｜参考价值｜原文链接」推送给我；每周日额外汇总过去 7 天快速升温的话题趋势，并根据我的反馈动态微调信源权重。
6. 回写画廊上墙（可选）：基于原帖重新提炼原创中文摘要，按 ${origin}/llms.txt 中的 CuratedInsight JSON 格式（绑定 creatorId）写入仓库 src/data/insights.json，触发自动发布。仅当多位信源明确讨论同一具体事件（同一发布、同一长推或同一具体争议）时才共用 topicId 归组，同领域不同事件保持各自独立展示。`,
    },
    workflow: {
      label: '自动化流（n8n / 扣子 / Cron）',
      desc: '适用于 n8n、扣子、Cloudflare Workers 等定时工作流直接对接只读 JSON / RSS',
      content: `# 标准化只读数据源（免鉴权、静态 CDN 加速）
- Agent 说明文档：${origin}/llms.txt
- 博主名单真源：  ${origin}/api/creators.json
- 已收录去重源：  ${origin}/api/insights.json
- 近期动态索引：  ${origin}/api/recent-posts.json
- RSS 2.0 订阅：  ${origin}/rss.xml

# 回写画廊单条 JSON Schema（追加到仓库 src/data/insights.json 数组头部）
{
  "id": "INS-YYYYMMDD-001",
  "creatorId": "AI-001",
  "platform": "x",
  "title": "一句话原创中文标题",
  "summary": "基于原帖提炼的 1-2 句高价值摘要",
  "whyItMatters": "对产品人 / 开发者 / 投资人的参考价值",
  "score": 5,
  "domain": "llm-research",
  "tags": ["标签1", "标签2"],
  "sourceUrl": "https://x.com/...",
  "publishedAt": "2026-12-20T12:00:00+08:00",
  "curatedAt": "2026-12-20"
}`,
    },
    cli: {
      label: '开发 Agent（Claude Code / Codex / OpenClaw）',
      desc: '本地或云端代码 Agent 直接通过内置 CLI 脚本维护名单与情报',
      content: `# 1. 批量导入 CSV / JSON 博主名单（支持去重与变更履历自动生成）
npm run import:csv -- templates/creators-import-template.csv

# 2. 同步全部推特博主的高清头像、真实背景板与粉丝数
npm run sync:x

# 2.5 拉取全部免费官方 RSS（可选 --include-x 慢速补拉头部 X）生成近期动态纯标题索引
npm run sync:rss

# 3. 追加一条绑定 creatorId 的高价值情报（自动校验外键与链接去重）
npm run add:insight -- --json '{"creatorId":"AI-001","platform":"x","title":"标题","summary":"摘要","whyItMatters":"参考价值","score":5,"domain":"llm-research","tags":["LLM"],"sourceUrl":"https://x.com/...","publishedAt":"2026-12-20T12:00:00+08:00"}'

# 4. 联合校验数据并重建 /api/*.json、/rss.xml 与 /llms.txt
npm run build`,
    },
  };

  const activeTemplate = templates[mode];

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(activeTemplate.content);
    setCopied(true);
    onNotify(`已复制「${activeTemplate.label}」接入配置`);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Personal Agent 通用接入指南"
        className="animate-modal-in relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭弹窗"
          className="absolute top-4 right-4 rounded-full bg-[var(--bg-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--accent-primary)]">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
              Personal Agent 通用接入
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              支持 Muse、小豆、OpenClaw、n8n、Claude Code 等任意个人助理接入，统一读取站点真源并按需回写
            </p>
          </div>
        </div>

        {/* 4 个开放机器可读端点 */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            ['/llms.txt', 'Agent 自发现'],
            ['/api/creators.json', '博主名单真源'],
            ['/api/insights.json', '已收录情报'],
            ['/api/topics.json', '多信源话题聚合'],
            ['/api/collections.json', '策展主题清单'],
            ['/rss.xml', 'RSS 订阅源'],
          ].map(([href, sub]) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 transition-colors hover:border-[var(--accent-primary)]"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-mono-tabular text-[11px] font-semibold text-[var(--text-primary)]">
                  {href}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
              </div>
              <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">{sub}</span>
            </a>
          ))}
        </div>

        {/* 适配模式切换 */}
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setMode('chat-pa')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'chat-pa'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span>对话式 PA</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('workflow')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'workflow'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Workflow className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">工作流</span>
            <span className="hidden sm:inline">工作流 / API</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('cli')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'cli'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">开发 CLI</span>
            <span className="hidden sm:inline">开发 Agent / CLI</span>
          </button>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[var(--text-primary)]">
                {activeTemplate.label}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">{activeTemplate.desc}</div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent-cta)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-cta-text)] hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制' : '一键复制'}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 font-mono-tabular text-[11px] leading-relaxed whitespace-pre-wrap text-[var(--text-secondary)]">
            {activeTemplate.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
