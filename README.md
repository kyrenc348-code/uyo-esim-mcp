# UYO eSIM MCP Server & Agent Skill (`com.uyosim/uyo-esim`)

[![kyrenc348-code/uyo-esim-mcp MCP server](https://glama.ai/mcp/servers/kyrenc348-code/uyo-esim-mcp/badges/score.svg)](https://glama.ai/mcp/servers/kyrenc348-code/uyo-esim-mcp)

Zero-dependency **Model Context Protocol (MCP)** server (both local `stdio` and remote Streamable HTTP) and portable **AI Agent Skill (`SKILL.md`)** for searching and comparing **591 live 5G/4G travel eSIM plans** across **117 countries** (Japan, South Korea, Mainland China, Thailand, Indonesia/Bali, Singapore, Taiwan, Europe 35 countries, USA, and Global), checking smartphone eSIM compatibility, and generating stateless 1-click guest checkout links — operated by [UYO eSIM](https://www.uyosim.com) (`UYO LLC`, Missouri, USA).

---

## Available Tools (6 Tools)

| Tool | Description |
| :--- | :--- |
| `search_esim_plans` | Filter live 5G/4G travel eSIM plans by country/city/region (`JP`, `CN`, `ID`, `KR`, `TH`, `Europe`, `Global`), minimum GB, validity days, and max USD price, with disclosed non-China/non-Hong Kong exit-IP routing metadata. |
| `recommend_trip_esim` | Given a destination, trip length in days, and estimated data usage (GB), returns the top 3 best-value UYO eSIM plans with Tier-1 carrier networks and direct guest checkout links. |
| `list_destinations` | Lists all 117 covered countries and regional passes with plan counts and starting USD prices. |
| `create_checkout_link` | Generates a stateless 1-click guest checkout URL (supports quantity 1–5 with automatic 5%/10% bundle discounts, promo codes, 11 UI languages, and 9 native presentment currencies via Apple Pay / Google Pay / cards). |
| `check_device_compatibility` | Verifies whether a smartphone or tablet model (`iPhone 15`, `Pixel 8`, `Galaxy S24`, etc.) supports eSIM hardware. |
| `get_uyo_provider_info` | Returns official `UYO LLC` operator info, open CC BY 4.0 Greater China exit-IP field-test matrix (`https://www.uyosim.com/en/tests/china`), UCP discovery URL (`https://www.uyosim.com/.well-known/ucp`), and 30-day unactivated refund policy. |

---

## 1. Install as a Local `stdio` MCP Server (Zero Dependencies, Node >= 18)

Clone or run directly with Node.js (no API key required):

```json
{
  "mcpServers": {
    "uyo-esim": {
      "command": "npx",
      "args": ["-y", "github:kyrenc348-code/uyo-esim-mcp"]
    }
  }
}
```

Or connect directly to the hosted **Streamable HTTP** remote endpoint:

```json
{
  "mcpServers": {
    "uyo-esim": {
      "url": "https://www.uyosim.com/api/mcp"
    }
  }
}
```

---

## 2. Install as an AI Agent Skill (`SKILL.md` / `skills.sh`)

Works out of the box with Claude Code, Cursor, Codex, Gemini CLI, and Antigravity:

```bash
npx skills add kyrenc348-code/uyo-esim-mcp
```

---

## 3. Try & Inspect Online on Glama

You can inspect and test `uyo-esim-mcp` in your browser before installing it via our [Glama MCP Server listing](https://glama.ai/mcp/servers/kyrenc348-code/uyo-esim-mcp), where you can:

- Browse all 6 server tools, JSON schemas, and check its quality score
- Test the server live online using [Glama MCP Inspector](https://glama.ai/mcp/inspector)

---

## 4. Universal Commerce Protocol (UCP) & Open Data Feeds

- **UCP Discovery Manifest**: `https://www.uyosim.com/.well-known/ucp`
- **MCP Server Card**: `https://www.uyosim.com/.well-known/mcp/server-card.json`
- **CC BY 4.0 Greater China Exit-IP Benchmark**: `https://www.uyosim.com/en/tests/china`

## License

MIT — © UYO LLC
