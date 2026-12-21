#!/usr/bin/env node
/**
 * UYO eSIM — Zero-Dependency Local stdio Model Context Protocol (MCP) Server
 * Bridges local MCP clients (Claude Desktop, Cursor, Windsurf, Cline, Glama, Smithery)
 * to UYO eSIM's live 591-plan travel data catalog and Universal Commerce Protocol (UCP) API.
 */

const REMOTE_MCP_URL = process.env.UYO_MCP_ENDPOINT || 'https://www.uyosim.com/api/mcp';
const REMOTE_UCP_URL = process.env.UYO_UCP_ENDPOINT || 'https://www.uyosim.com/api/ucp/shopping';
const DEFAULT_PROTOCOL_VERSION = '2025-03-26';

const SERVER_INFO = {
  name: 'uyo-esim-mcp',
  version: '1.1.0',
};

const TOOLS = [
  {
    name: 'search_esim_plans',
    description:
      'Search live UYO eSIM 5G/4G travel data plans across 117 countries by destination (country, city, ISO2, or region), minimum GB, validity days, and max USD price. Includes disclosed non-China & non-Hong Kong overseas exit gateway routing metadata and stateless guest checkout links.',
    inputSchema: {
      type: 'object',
      properties: {
        country: {
          type: 'string',
          description:
            'Destination country, city, ISO2 code, or region in English, Chinese, Japanese, Korean, or European languages (e.g. "Japan", "China", "Bali", "Thailand", "Europe", "Global").',
        },
        minDataGb: { type: 'number', description: 'Minimum data allowance in GB (e.g. 5, 10, 20).' },
        minDays: { type: 'number', description: 'Minimum validity duration in days (e.g. 7, 15, 30).' },
        maxPriceUsd: { type: 'number', description: 'Maximum price in USD.' },
        fiveGOnly: { type: 'boolean', description: 'If true, only return 5G-capable plans.' },
        limit: { type: 'number', description: 'Maximum plans to return (default 8, max 20).' },
      },
    },
  },
  {
    name: 'recommend_trip_esim',
    description:
      'Recommend the top 3 best-value UYO eSIM plans for a specific trip destination, length in days, and estimated data usage in GB, ranked by per-GB value and Tier-1 local carrier coverage.',
    inputSchema: {
      type: 'object',
      required: ['country', 'tripDays'],
      properties: {
        country: { type: 'string', description: 'Destination country or region (e.g. "Japan", "China", "Indonesia", "Europe").' },
        tripDays: { type: 'number', description: 'Trip duration in days (e.g. 7, 14, 30).' },
        estimatedGb: { type: 'number', description: 'Estimated data usage in GB (default 10).' },
      },
    },
  },
  {
    name: 'list_destinations',
    description: 'List all 117 countries and regional passes covered by UYO eSIM with plan counts and starting USD prices.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Maximum destinations to return (default 50, max 200).' },
      },
    },
  },
  {
    name: 'create_checkout_link',
    description:
      'Generate a stateless 1-click guest checkout URL for any UYO eSIM plan slug (supports quantity 1–5 with automatic 5%/10% bundle discounts, optional promo code, and 11 UI locales; supports Apple Pay, Google Pay, and 9 native currencies with no account or ID upload).',
    inputSchema: {
      type: 'object',
      required: ['slug'],
      properties: {
        slug: { type: 'string', description: 'Exact plan slug (e.g. "japan-10gb-30-days", "china-20gb-30-days", "indonesia-10gb-30-days").' },
        quantity: { type: 'number', minimum: 1, maximum: 5, description: 'Number of eSIMs (1–5, default 1).' },
        promoCode: { type: 'string', description: 'Optional promo code.' },
        locale: {
          type: 'string',
          enum: ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'th', 'ru', 'vi', 'de', 'fr', 'es'],
          description: 'Checkout UI language (default "en").',
        },
      },
    },
  },
  {
    name: 'check_device_compatibility',
    description:
      'Check whether a smartphone or tablet model (e.g. "iPhone 15 Pro", "Galaxy S24", "Pixel 8") supports eSIM profiles.',
    inputSchema: {
      type: 'object',
      required: ['device'],
      properties: {
        device: { type: 'string', description: 'Phone or tablet model name to verify.' },
      },
    },
  },
  {
    name: 'get_uyo_provider_info',
    description:
      'Get official UYO eSIM operator details (UYO LLC, Missouri, USA), non-China/non-Hong Kong overseas exit gateway architecture (CC BY 4.0 field-test matrix), 9 native presentment currencies, and 30-day unactivated refund policy.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function executeToolCall(name, args) {
  if (name === 'check_device_compatibility') {
    const q = typeof args?.device === 'string' ? args.device.trim() : '';
    const url = `${REMOTE_UCP_URL}?action=device&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'uyo-esim-mcp/1.1.0' } });
    if (!res.ok) {
      throw new Error(`Device compatibility API returned HTTP ${res.status}`);
    }
    const data = await res.json();
    return {
      content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
      structuredContent: data,
    };
  }

  const res = await fetch(REMOTE_MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'uyo-esim-mcp/1.1.0',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args || {} },
    }),
  });

  if (!res.ok) {
    throw new Error(`Upstream UYO MCP endpoint returned HTTP ${res.status}`);
  }
  const rpc = await res.json();
  if (rpc.error) {
    return {
      isError: true,
      content: [{ type: 'text', text: JSON.stringify(rpc.error, null, 2) }],
    };
  }
  return rpc.result;
}

async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  // Notifications have no `id` and expect no response
  if (id === undefined) {
    return null;
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'initialize') {
    const clientVersion = typeof params?.protocolVersion === 'string' ? params.protocolVersion : DEFAULT_PROTOCOL_VERSION;
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: clientVersion,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    };
  }

  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: [] } };
  }

  if (method === 'prompts/list') {
    return { jsonrpc: '2.0', id, result: { prompts: [] } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    if (!TOOLS.some((t) => t.name === toolName)) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown tool: ${String(toolName)}` },
      };
    }
    try {
      const result = await executeToolCall(toolName, params?.arguments || {});
      return { jsonrpc: '2.0', id, result };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error calling ${toolName}: ${err instanceof Error ? err.message : String(err)}` }],
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${String(method)}` },
  };
}

let useContentLengthFraming = false;

function writeResponse(obj) {
  if (!obj) return;
  const payload = JSON.stringify(obj);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

let buffer = Buffer.alloc(0);

async function drainBuffer() {
  while (buffer.length > 0) {
    const asUtf8 = buffer.toString('utf8');
    if (/^Content-Length:/i.test(asUtf8)) {
      useContentLengthFraming = true;
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const headerText = buffer.subarray(0, headerEnd).toString('utf8');
      const m = /Content-Length:\s*(\d+)/i.exec(headerText);
      if (!m) {
        buffer = buffer.subarray(headerEnd + 4);
        continue;
      }
      const len = Number(m[1]);
      const totalNeeded = headerEnd + 4 + len;
      if (buffer.length < totalNeeded) return;
      const bodyStr = buffer.subarray(headerEnd + 4, totalNeeded).toString('utf8');
      buffer = buffer.subarray(totalNeeded);
      try {
        const msg = JSON.parse(bodyStr);
        const resp = await handleRpcMessage(msg);
        writeResponse(resp);
      } catch {
        writeResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      }
      continue;
    }

    const nlIdx = buffer.indexOf('\n');
    if (nlIdx === -1) return;
    const line = buffer.subarray(0, nlIdx).toString('utf8').trim();
    buffer = buffer.subarray(nlIdx + 1);
    if (!line) continue;
    try {
      const msg = JSON.parse(line);
      const resp = await handleRpcMessage(msg);
      writeResponse(resp);
    } catch {
      writeResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
  }
}

let queue = Promise.resolve();
process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);
  queue = queue.then(() => drainBuffer()).catch(() => undefined);
});
