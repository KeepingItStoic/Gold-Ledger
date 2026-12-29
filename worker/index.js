// Gold Ledger brokerage proxy (Cloudflare Worker). READ-ONLY.
// Holds the SnapTrade secrets so they never appear in the public app.
// Secrets (set with `wrangler secret put`, or in worker/.dev.vars for local runs):
//   SNAPTRADE_CLIENT_ID, SNAPTRADE_CONSUMER_KEY, APP_PASSPHRASE
const API = 'https://api.snaptrade.com';
const ORIGIN = 'https://keepingitstoic.github.io';

const cors = o => ({
  'Access-Control-Allow-Origin': o === ORIGIN || o === 'http://localhost:8000' ? o : ORIGIN,
  'Access-Control-Allow-Headers': 'Authorization',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Vary': 'Origin',
});
const json = (body, status, o) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(o) } });

// Same signing as tools/check-accounts.mjs: HMAC-SHA256 over {content,path,query}, base64.
async function snap(env, path, extra = {}) {
  const query = new URLSearchParams({
    clientId: env.SNAPTRADE_CLIENT_ID.trim(), ...extra, timestamp: String(Math.floor(Date.now() / 1000)),
  }).toString();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SNAPTRADE_CONSUMER_KEY.trim()),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(JSON.stringify({ content: null, path, query })));
  const res = await fetch(`${API}${path}?${query}`, { headers: { Signature: btoa(String.fromCharCode(...new Uint8Array(sig))) } });
  if (!res.ok) throw new Error(`SnapTrade ${res.status} on ${path}`);
  return res.json();
}

const list = b => (Array.isArray(b) ? b : b?.results ?? b?.positions ?? []);
// SnapTrade nests the ticker a few levels deep depending on the broker.
const ticker = p => { let s = p.symbol; while (s && typeof s === 'object') s = s.symbol ?? s.raw_symbol; return typeof s === 'string' ? s : null; };

function sameSecret(a, b) { // avoid early-exit compare
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(o) });
    if (req.method !== 'GET' || new URL(req.url).pathname !== '/holdings') return json({ error: 'not found' }, 404, o);

    const pass = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
    if (!env.APP_PASSPHRASE || !sameSecret(pass, env.APP_PASSPHRASE)) return json({ error: 'bad passphrase' }, 401, o);

    try {
      const accounts = list(await snap(env, '/accounts/all'));
      const out = [];
      for (const a of accounts) {
        const positions = list(await snap(env, `/accounts/${a.id}/positions`))
          .map(p => ({ symbol: ticker(p), units: p.units ?? p.fractional_units ?? null, price: p.price ?? null, avgCost: p.average_purchase_price ?? null }))
          .filter(p => p.symbol && p.units > 0 && p.price > 0);
        out.push({ id: a.id, name: a.display_name ?? a.name ?? '', type: a.raw_type ?? a.kind ?? '', positions });
      }
      return json({ accounts: out }, 200, o);
    } catch (e) {
      return json({ error: String(e.message || e) }, 502, o);
    }
  },
};
