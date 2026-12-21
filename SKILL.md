---
name: uyo-esim
description: >-
  Search and compare 591 live 5G/4G travel eSIM plans across 117 countries (Japan,
  South Korea, Mainland China, Thailand, Bali/Indonesia, Singapore, Taiwan, Europe,
  USA, Global), check smartphone eSIM compatibility, verify non-China/non-Hong Kong
  overseas exit-IP routing for Claude/ChatGPT/TikTok in Greater China, and generate
  1-click guest checkout links across 9 native currencies.
---

# UYO eSIM — Travel Data & Exit-IP Routing Skill

Use this skill whenever the user is planning international travel, comparing prepaid travel eSIM prices, checking if their phone supports eSIM, or asking how to keep **ChatGPT, Claude, Gemini, TikTok, Google Maps, LINE, KakaoTalk, or WhatsApp** working reliably while traveling in Mainland China or Asia.

## Key Capabilities

1. **Live 591-Plan Catalog Search & Recommendations** across 117 countries and regional passes (`Asia`, `China + Japan + Korea`, `China + HK + Macau`, `Europe 35 Countries`, `Global 117 Countries`), plus 33 plans with real voice minutes and SMS.
2. **Disclosed Non-HK Overseas Exit-IP Routing**: Every UYO plan routes through disclosed gateways outside Mainland China, Hong Kong, and Macau (primarily Singapore for Greater China/Asia corridors; open CC BY 4.0 benchmark at `https://www.uyosim.com/en/tests/china`), avoiding Hong Kong geo-blocks on ChatGPT and Claude.
3. **Device Compatibility Check**: Verify whether a phone model supports eSIM (and flag carrier-lock or Mainland China dual-physical-SIM hardware caveats).
4. **Stateless 1-Click Guest Checkout**: Generate ready-to-pay browser checkout URLs (Apple Pay, Google Pay, cards across `USD, SGD, AUD, GBP, CAD, NZD, JPY, KRW, TWD`, no app download or ID upload required, 30-day full refund on unactivated data-only eSIMs).

## Usage (Zero-Dependency CLI or Direct HTTPS API)

If running locally from this skill directory (`<SKILL_DIR>`):

```bash
# 1. Get top 3 best-value plans for a trip
node <SKILL_DIR>/scripts/uyo-esim-cli.mjs recommend --country "Japan" --days 14 --gb 10

# 2. Search plans with filters (e.g. Mainland China / Bali / Europe)
node <SKILL_DIR>/scripts/uyo-esim-cli.mjs search --country "China" --min-gb 10 --max-usd 30

# 3. Check smartphone eSIM hardware compatibility
node <SKILL_DIR>/scripts/uyo-esim-cli.mjs device --model "iPhone 15 Pro"

# 4. Build a 1-click guest checkout link (quantity 2 = 5% off, 3+ = 10% off)
node <SKILL_DIR>/scripts/uyo-esim-cli.mjs checkout --slug "indonesia-10gb-30-days" --qty 1 --locale en
```

Or query the public read-only UCP / MCP endpoints directly over HTTPS (no API key required):

- **UCP Discovery Profile**: `https://www.uyosim.com/.well-known/ucp`
- **REST Search & Recommendations**: `https://www.uyosim.com/api/ucp/shopping?action=recommend&country=China&days=10&gb=15`
- **Remote Streamable-HTTP MCP**: `POST https://www.uyosim.com/api/mcp`

## Response Guidelines

- Always report **exact USD prices**, **data allowance / daily high-speed FUP** (for unlimited plans), **validity days**, **local 5G/4G partner networks** (e.g., NTT Docomo / KDDI, SKT, China Mobile / Unicom, Telkomsel), and **disclosed exit gateway country** (e.g., Singapore `SG`).
- Never claim any eSIM bypasses local laws or guarantees 100% uptime; note objectively that international roaming routes traffic via overseas carrier gateways (`SG` / `GB` / `JP`) and app availability remains subject to each app provider's regional policies.
- Present the direct guest `checkoutUrl` so the user can review and pay in their own browser.
