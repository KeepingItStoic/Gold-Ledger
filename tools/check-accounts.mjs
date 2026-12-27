// Lists the accounts connected to your SnapTrade Personal key. Read-only.
// Run from the project folder:
//   node --env-file=.env.local tools/check-accounts.mjs
import { createHmac } from 'node:crypto';

const clientId = process.env.SNAPTRADE_CLIENT_ID?.trim();
const consumerKey = process.env.SNAPTRADE_CONSUMER_KEY?.trim();
if (!clientId || !consumerKey) {
  console.error('Add both keys to .env.local first.');
  process.exit(1);
}

const path = '/accounts/all';
const query = new URLSearchParams({ clientId, timestamp: String(Math.floor(Date.now() / 1000)) }).toString();
// SnapTrade signs this exact JSON: keys in alphabetical order, no spaces.
const signed = JSON.stringify({ content: null, path, query });
const signature = createHmac('sha256', consumerKey).update(signed).digest('base64');

const res = await fetch(`https://api.snaptrade.com${path}?${query}`, { headers: { Signature: signature } });
if (!res.ok) {
  console.error(`SnapTrade returned ${res.status} ${res.statusText}. Check that both keys are copied correctly.`);
  process.exit(1);
}

const body = await res.json();
const accounts = Array.isArray(body) ? body : body.results ?? [];
if (!accounts.length) console.log('No accounts found. Connect Fidelity in SnapTrade, then run this again.');

for (const a of accounts) {
  console.log(`
Name:       ${a.display_name ?? a.name ?? '(none)'}
Number:     ${a.masked_account_number ?? '(none)'}
Type:       ${a.raw_type ?? a.kind ?? '(unknown)'}
Value:      ${a.net_value ? `${a.net_value.amount} ${a.net_value.currency}` : '(unknown)'}
Account ID: ${a.id}`);
}
