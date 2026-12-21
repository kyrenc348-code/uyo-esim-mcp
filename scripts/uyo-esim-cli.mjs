#!/usr/bin/env node
/**
 * Standalone CLI helper for the UYO eSIM Agent Skill (`SKILL.md`).
 * Usage:
 *   node scripts/uyo-esim-cli.mjs recommend --country Japan --days 14 --gb 10
 *   node scripts/uyo-esim-cli.mjs search --country China --min-gb 10 --max-usd 25
 *   node scripts/uyo-esim-cli.mjs checkout --slug indonesia-10gb-30-days --qty 1 --locale en
 *   node scripts/uyo-esim-cli.mjs device --model "iPhone 15 Pro"
 */

const MCP_URL = 'https://www.uyosim.com/api/mcp';
const UCP_URL = 'https://www.uyosim.com/api/ucp/shopping';

function parseFlags(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        out[key] = next;
        i++;
      } else {
        out[key] = 'true';
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

async function callMcp(name, args) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  });
  const json = await res.json();
  return json.result?.structuredContent ?? json;
}

async function main() {
  const flags = parseFlags(process.argv.slice(2));
  const cmd = (flags._[0] || 'recommend').toLowerCase();

  if (cmd === 'device') {
    const q = flags.model || flags.q || flags._[1] || 'iPhone 15';
    const res = await fetch(`${UCP_URL}?action=device&q=${encodeURIComponent(q)}`);
    console.log(JSON.stringify(await res.json(), null, 2));
    return;
  }

  if (cmd === 'search') {
    const out = await callMcp('search_esim_plans', {
      ...(flags.country ? { country: flags.country } : {}),
      ...(flags['min-gb'] ? { minDataGb: Number(flags['min-gb']) } : {}),
      ...(flags['min-days'] ? { minDays: Number(flags['min-days']) } : {}),
      ...(flags['max-usd'] ? { maxPriceUsd: Number(flags['max-usd']) } : {}),
      limit: Number(flags.limit || 8),
    });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'checkout') {
    const out = await callMcp('create_checkout_link', {
      slug: flags.slug || flags._[1] || '',
      quantity: Number(flags.qty || 1),
      locale: flags.locale || 'en',
      ...(flags.promo ? { promoCode: flags.promo } : {}),
    });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === 'destinations') {
    const out = await callMcp('list_destinations', { limit: Number(flags.limit || 50) });
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  // Default: recommend
  const out = await callMcp('recommend_trip_esim', {
    country: flags.country || flags._[1] || 'Japan',
    tripDays: Number(flags.days || 7),
    estimatedGb: Number(flags.gb || 10),
  });
  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
