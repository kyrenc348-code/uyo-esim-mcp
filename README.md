# UYO eSIM MCP Server (`com.uyosim/uyo-esim`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-kyrenc348-code-uyo-esim-mcp-b1e0f4ae/badge.svg)](https://www.tensorblock.co/mcp/servers/github-kyrenc348-code-uyo-esim-mcp-b1e0f4ae)

Remote, read-only **Model Context Protocol (MCP)** server for discovering and comparing **440+ live 5G travel eSIM plans** across **117+ destinations** (Japan, South Korea, Thailand, China, Singapore, Malaysia, Indonesia/Bali, Europe 35 countries, USA, and Global) powered by [UYO eSIM](https://www.uyosim.com) (UYO LLC, Missouri, USA).

## Remote Endpoint (Streamable HTTP, No Auth Required)

- **Endpoint:** `https://www.uyosim.com/api/mcp`
- **Server Card:** `https://www.uyosim.com/.well-known/mcp/server-card.json`
- **Transport:** Streamable HTTP (`POST` JSON-RPC 2.0, `GET` discovery metadata)

## Available Tools

| Tool | Description |
| :--- | :--- |
| `search_esim_plans` | Filter live 5G travel eSIM plans by country/region (`JP`, `TH`, `CN`, `KR`, `Europe`, `Global`), minimum GB, validity days, and max USD price. |
| `recommend_trip_esim` | Given a destination, trip length in days, and estimated data need (GB), returns the top 3 best-value UYO plans with direct guest checkout links. |
| `list_destinations` | Lists all covered countries with plan counts and starting USD prices. |
| `get_uyo_provider_info` | Returns official UYO LLC operator details, clean non-HK exit IP routing info, refund policy, and live JSON feed URLs. |

## Quick Test (`curl`)

```bash
curl -s -X POST https://www.uyosim.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"recommend_trip_esim","arguments":{"country":"Japan","tripDays":14,"estimatedGb":10}}}'
```

## Connect in Claude Desktop / Cursor / Windsurf

```json
{
  "mcpServers": {
    "uyo-esim": {
      "url": "https://www.uyosim.com/api/mcp"
    }
  }
}
```
