/**
 * Cloudflare Pages Function: 远程只读 MCP Server (Streamable HTTP / JSON-RPC 2.0)
 * 端点地址: https://ai-curated.pages.dev/mcp
 *
 * 严格纯只读：仅从站点自身静态资产 (/api/*.json) 检索公开策展数据，不提供任何写入能力。
 */

interface PagesContext {
  request: Request;
  env: {
    ASSETS: {
      fetch: (input: Request | URL | string) => Promise<Response>;
    };
  };
}

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

interface CreatorItem {
  id: string;
  name: string;
  aliases?: string[];
  entityType: string;
  tier: string;
  status: string;
  domains: string[];
  tags: string[];
  curatorNote: string;
  github?: string;
  lastActiveAt?: string;
  platforms: Record<
    string,
    {
      handle: string;
      url: string;
      rssUrl?: string;
      followers?: number;
      followersLabel?: string;
    }
  >;
}

interface InsightItem {
  id: string;
  creatorId: string;
  topicId?: string;
  platform: string;
  title: string;
  summary: string;
  whyItMatters: string;
  score: number;
  domain: string;
  tags: string[];
  sourceUrl: string;
  publishedAt: string;
}

interface TopicItem {
  id: string;
  title: string;
  summary: string;
  angles?: string[];
  domain: string;
  tags: string[];
  createdAt: string;
  insightCount?: number;
}

interface CollectionItem {
  id: string;
  scenario: string;
  title: string;
  subtitle: string;
  curatorReason: string;
  creatorIds: string[];
  creatorCount?: number;
  creators?: Array<{ id: string; name: string; platforms: Record<string, unknown> }>;
}

interface RecentPostItem {
  id: string;
  creatorId: string;
  platform: string;
  title: string;
  url: string;
  publishedAt: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
};

const SERVER_INFO = {
  name: 'ai-curated-vault-mcp',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'search_creators',
    description:
      '按关键词、领域、平台、主体类型或影响力等级检索 AI 博主精选画廊中 238+ 位策展信源（纯只读）。',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '搜索关键词（匹配主名、别名、平台账号、标签或策展短评）',
        },
        domain: {
          type: 'string',
          enum: [
            'llm-research',
            'ai-coding',
            'indie-product',
            'ai-business',
            'ai-media',
            'tools-agent',
          ],
          description: '按 AI 细分领域过滤',
        },
        platform: {
          type: 'string',
          enum: ['x', 'jike', 'youtube', 'blog'],
          description: '按收录平台过滤',
        },
        entityType: {
          type: 'string',
          enum: ['individual', 'organization'],
          description: '按个人博主或官方机构过滤',
        },
        tier: {
          type: 'string',
          enum: ['top', 'featured', 'rising', 'grassroots'],
          description: '按影响力分层过滤',
        },
        limit: {
          type: 'number',
          description: '返回数量上限（默认 10，最大 30）',
        },
      },
    },
  },
  {
    name: 'get_high_value_insights',
    description:
      '获取已策展的 4-5 分高价值 AI 情报以及多信源同事件热议话题列表（纯只读）。',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: [
            'llm-research',
            'ai-coding',
            'indie-product',
            'ai-business',
            'ai-media',
            'tools-agent',
          ],
          description: '按领域过滤',
        },
        minScore: {
          type: 'number',
          enum: [4, 5],
          description: '最低评分（4 或 5）',
        },
        limit: {
          type: 'number',
          description: '返回条数上限（默认 10，最大 25）',
        },
      },
    },
  },
  {
    name: 'list_collections',
    description:
      '获取全部场景化策展主题清单（如 AI 编程实战 10 人、AI 出海与投资等），或按 collectionId 查看单个清单明细。',
    inputSchema: {
      type: 'object',
      properties: {
        collectionId: {
          type: 'string',
          description: '可选：指定主题清单 ID（如 COL-001）查看完整入选博主',
        },
      },
    },
  },
  {
    name: 'get_creator_profile',
    description:
      '按信源编号（如 AI-001）或名称/账号查询某位 AI 博主或机构的完整多平台档案、精选动态与近期动态纯标题索引。',
    inputSchema: {
      type: 'object',
      properties: {
        idOrQuery: {
          type: 'string',
          description: '信源 ID（如 AI-001）或博主名称/handle（如 Karpathy、宝玉）',
        },
      },
      required: ['idOrQuery'],
    },
  },
];

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function rpcOk(id: string | number | null | undefined, result: unknown): Response {
  return jsonResponse({ jsonrpc: '2.0', id: id ?? null, result });
}

function rpcError(
  id: string | number | null | undefined,
  code: number,
  message: string
): Response {
  return jsonResponse({
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code, message },
  });
}

async function loadStaticJson<T>(ctx: PagesContext, assetPath: string): Promise<T> {
  const url = new URL(assetPath, ctx.request.url);
  const res = await ctx.env.ASSETS.fetch(new Request(url.toString()));
  if (!res.ok) {
    throw new Error(`Failed to load ${assetPath}: HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

function maxFollowers(c: CreatorItem): number {
  return Math.max(
    c.platforms?.x?.followers ?? 0,
    c.platforms?.jike?.followers ?? 0,
    c.platforms?.youtube?.followers ?? 0,
    c.platforms?.blog?.followers ?? 0
  );
}

async function handleToolCall(
  ctx: PagesContext,
  name: string,
  args: Record<string, unknown>
): Promise<{ content: Array<{ type: 'text'; text: string }>; isError?: boolean }> {
  if (name === 'search_creators') {
    const data = await loadStaticJson<{ creators: CreatorItem[] }>(ctx, '/api/creators.json');
    const q = String(args.query || '').trim().toLowerCase();
    const domain = args.domain ? String(args.domain) : '';
    const platform = args.platform ? String(args.platform) : '';
    const entityType = args.entityType ? String(args.entityType) : '';
    const tier = args.tier ? String(args.tier) : '';
    const limit = Math.min(30, Math.max(1, Number(args.limit) || 10));

    let list = data.creators.filter((c) => c.status === 'active');
    if (domain) list = list.filter((c) => c.domains.includes(domain));
    if (platform) list = list.filter((c) => Boolean(c.platforms?.[platform]));
    if (entityType) list = list.filter((c) => c.entityType === entityType);
    if (tier) list = list.filter((c) => c.tier === tier);
    if (q) {
      list = list.filter((c) => {
        const hay = [
          c.id,
          c.name,
          ...(c.aliases ?? []),
          c.curatorNote,
          ...(c.tags ?? []),
          ...Object.values(c.platforms || {}).map((p) => p?.handle || ''),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    list.sort((a, b) => {
      if (platform) {
        const diff =
          (b.platforms?.[platform]?.followers ?? 0) - (a.platforms?.[platform]?.followers ?? 0);
        if (diff !== 0) return diff;
      }
      return maxFollowers(b) - maxFollowers(a);
    });

    const sliced = list.slice(0, limit);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              source: 'https://ai-curated.pages.dev',
              matched: list.length,
              returned: sliced.length,
              creators: sliced,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'get_high_value_insights') {
    const [insightsData, topicsData] = await Promise.all([
      loadStaticJson<{ insights: InsightItem[] }>(ctx, '/api/insights.json'),
      loadStaticJson<{ topics: TopicItem[] }>(ctx, '/api/topics.json'),
    ]);
    const domain = args.domain ? String(args.domain) : '';
    const minScore = Number(args.minScore) === 5 ? 5 : 4;
    const limit = Math.min(25, Math.max(1, Number(args.limit) || 10));

    let insights = insightsData.insights.filter((i) => i.score >= minScore);
    let topics = topicsData.topics;
    if (domain) {
      insights = insights.filter((i) => i.domain === domain);
      topics = topics.filter((t) => t.domain === domain);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              source: 'https://ai-curated.pages.dev',
              topics,
              totalMatchedInsights: insights.length,
              insights: insights.slice(0, limit),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'list_collections') {
    const data = await loadStaticJson<{ collections: CollectionItem[] }>(
      ctx,
      '/api/collections.json'
    );
    const collectionId = args.collectionId ? String(args.collectionId).trim() : '';
    const items = collectionId
      ? data.collections.filter((c) => c.id.toLowerCase() === collectionId.toLowerCase())
      : data.collections;

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              source: 'https://ai-curated.pages.dev',
              total: items.length,
              collections: items,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'get_creator_profile') {
    const needle = String(args.idOrQuery || '').trim().toLowerCase();
    if (!needle) {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Missing required parameter: idOrQuery' }],
      };
    }

    const [creatorsData, insightsData, recentData] = await Promise.all([
      loadStaticJson<{ creators: CreatorItem[] }>(ctx, '/api/creators.json'),
      loadStaticJson<{ insights: InsightItem[] }>(ctx, '/api/insights.json'),
      loadStaticJson<{ posts: RecentPostItem[] }>(ctx, '/api/recent-posts.json'),
    ]);

    const exact = creatorsData.creators.find(
      (c) =>
        c.id.toLowerCase() === needle ||
        c.name.toLowerCase() === needle ||
        Object.values(c.platforms || {}).some(
          (p) => p?.handle?.replace(/^@/, '').toLowerCase() === needle.replace(/^@/, '')
        )
    );
    const found =
      exact ??
      creatorsData.creators.find((c) =>
        [
          c.name,
          ...(c.aliases ?? []),
          ...Object.values(c.platforms || {}).map((p) => p?.handle || ''),
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      );

    if (!found) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ found: false, query: args.idOrQuery }, null, 2),
          },
        ],
      };
    }

    const insights = insightsData.insights.filter((i) => i.creatorId === found.id);
    const recentPosts = recentData.posts.filter((p) => p.creatorId === found.id).slice(0, 5);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              found: true,
              source: 'https://ai-curated.pages.dev',
              creator: found,
              insights,
              recentPosts,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Unknown tool: ${name}` }],
  };
}

export async function onRequest(ctx: PagesContext): Promise<Response> {
  const { method } = ctx.request;

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (method === 'GET') {
    return jsonResponse({
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      mode: 'read-only',
      protocol: 'MCP Streamable HTTP (JSON-RPC 2.0 via POST)',
      endpoint: 'https://ai-curated.pages.dev/mcp',
      tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
      docs: 'https://ai-curated.pages.dev/llms.txt',
    });
  }

  if (method !== 'POST') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  let body: JsonRpcRequest;
  try {
    body = (await ctx.request.json()) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, 'Parse error: invalid JSON body');
  }

  const rpcMethod = body?.method;
  const id = body?.id;

  if (rpcMethod === 'initialize') {
    return rpcOk(id, {
      protocolVersion: '2025-03-26',
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (rpcMethod === 'notifications/initialized') {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (rpcMethod === 'ping') {
    return rpcOk(id, {});
  }

  if (rpcMethod === 'tools/list') {
    return rpcOk(id, { tools: TOOLS });
  }

  if (rpcMethod === 'tools/call') {
    const params = (body.params ?? {}) as {
      name?: string;
      arguments?: Record<string, unknown>;
    };
    if (!params.name) {
      return rpcError(id, -32602, 'Invalid params: missing tool name');
    }
    try {
      const result = await handleToolCall(ctx, params.name, params.arguments ?? {});
      return rpcOk(id, result);
    } catch (err) {
      return rpcError(id, -32603, err instanceof Error ? err.message : String(err));
    }
  }

  return rpcError(id, -32601, `Method not found: ${String(rpcMethod)}`);
}
