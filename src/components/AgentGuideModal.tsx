import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  MessageSquare,
  Plug,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface AgentGuideModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type GuideMode = 'chat-pa' | 'skill' | 'mcp' | 'workflow';

export function AgentGuideModal({ open, onClose, onNotify }: AgentGuideModalProps) {
  const [mode, setMode] = useState<GuideMode>('chat-pa');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ai-curated.pages.dev';

  const templates: Record<GuideMode, { label: string; desc: string; content: string }> = {
    'chat-pa': {
      label: '对话式 PA（Muse / 小豆等）',
      desc: '直接复制给 Meta Muse、小豆或任意支持定时任务与联网的 Personal Agent（纯只读接入）',
      content: `请帮我设置一个定时后台任务（例如每天早上 8 点或每 4 小时运行一次），读取这个 AI 信源画廊并给我推送高价值情报：

1. 读取协议与最新名单：先读取 ${origin}/llms.txt 了解数据结构，再拉取 ${origin}/api/creators.json 获取最新多平台 AI 信源名单（覆盖推特、即刻、YouTube 与官方博客 RSS）。
2. 直接消费已策展内容：可优先拉取 ${origin}/api/insights.json 与 ${origin}/api/topics.json，快速获取站点已筛选的 4-5 分干货与多信源热议话题；如需自主巡检，以已收录的 sourceUrl 做去重。
3. 多信源双轨自主巡检（可选）：
   - 推特 (X)：可通过免费开源 FxTwitter RSS（https://fxtwitter.com/<用户名>/feed.xml?count=5，公共实例注意慢速分批防限流）巡检名单中的重点 X 博主。
   - YouTube / 官网博客 / 即刻：直接拉取名单内置的标准 rssUrl（仅读标题/时间/原链，不搬运全文）与即刻主页。
4. 价值打分（1-5 分）与筛选规则：只保留 4-5 分高价值内容，重点捕捉「互动远超账号日常均值的超额爆款」；同一事件多人讨论时优先追溯最初一手源头，过滤水贴与纯转发。
5. 节奏与个人推送：日常将 4-5 分内容按「【领域｜分值】博主名（平台）｜一句话结论｜参考价值｜原文链接」推送给我；每周日额外汇总过去 7 天快速升温的话题趋势，并根据我的反馈动态微调信源权重。`,
    },
    skill: {
      label: 'Agent Skill（一键安装）',
      desc: '适用于 Claude Code、Codex、OpenClaw、Antigravity 等支持 Skill 的 AI 工具，一行命令安装即用',
      content: `# 1. 一行命令安装 AI Curated Radar 技能（纯只读）
npx skills add molinknight/ai-creators-vault

# 2. 装好后可直接对你的 AI 说：
- 「帮我从 AI 博主画廊里找 5 位 AI 编程实战博主」
- 「拉一下今天的高价值 AI 情报和多信源热议话题」
- 「按 AI Curated Radar 里的信源，帮我出一份今天的 AI 情报简报」

# Skill 源码地址
https://github.com/molinknight/ai-creators-vault/blob/main/skills/ai-curated-radar/SKILL.md`,
    },
    mcp: {
      label: '只读远程 MCP（Streamable HTTP）',
      desc: '适用于 Claude Desktop、Cursor、Antigravity 等支持远程 MCP 的客户端，免鉴权即配即用',
      content: `{
  "mcpServers": {
    "ai-curated": {
      "url": "${origin}/mcp"
    }
  }
}

# 已开放 4 个只读工具：
# - search_creators       按领域/平台/等级搜索 238+ 位策展信源
# - get_high_value_insights 获取 4-5 分高价值情报与多信源热议
# - list_collections      查看场景化策展主题清单
# - get_creator_profile   查询单人多平台档案与近期动态索引`,
    },
    workflow: {
      label: '自动化流 / 订阅（n8n / 扣子 / 阅读器）',
      desc: '适用于 n8n、扣子、Cloudflare Workers、Follow 等工具直接对接公开只读 JSON / RSS',
      content: `# 公开只读数据源（免鉴权、全球 CDN 加速）
- Agent 说明文档：${origin}/llms.txt
- 远程只读 MCP：  ${origin}/mcp
- 博主名单真源：  ${origin}/api/creators.json
- 已收录精选情报：${origin}/api/insights.json
- 多信源话题聚合：${origin}/api/topics.json
- 策展主题清单：  ${origin}/api/collections.json
- 近期动态纯索引：${origin}/api/recent-posts.json
- RSS 2.0 订阅：  ${origin}/rss.xml

# 推荐用法
1. 直接把 ${origin}/rss.xml 添加到 Follow / Reeder / Inoreader 订阅高价值精选。
2. 在 n8n / 扣子中定时 GET ${origin}/api/insights.json 与 ${origin}/api/creators.json，按 domain、tier 或 score=5 过滤后推送到飞书、微信或邮件。`,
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
          className="absolute top-4 right-4 cursor-pointer rounded-full bg-[var(--bg-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
              支持对话式 PA、一键安装 Agent Skill、只读远程 MCP 与 JSON / RSS 订阅
            </p>
          </div>
        </div>

        {/* 开放只读机器可读端点 */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            ['/mcp', '只读远程 MCP'],
            ['/llms.txt', '智能体说明文档'],
            ['/api/creators.json', '博主名单真源'],
            ['/api/insights.json', '已收录精选情报'],
            ['/api/collections.json', '策展主题清单'],
            ['/rss.xml', 'RSS 2.0 订阅源'],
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

        {/* 适配模式切换（4 种纯只读接入方式） */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setMode('chat-pa')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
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
            onClick={() => setMode('skill')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'skill'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Agent Skill</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('mcp')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'mcp'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Plug className="h-3.5 w-3.5 shrink-0" />
            <span>只读 MCP</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('workflow')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'workflow'
                ? 'bg-[var(--bg-card)] font-semibold text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Workflow className="h-3.5 w-3.5 shrink-0" />
            <span>工作流 / API</span>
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
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent-cta)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-cta-text)] hover:opacity-90"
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
