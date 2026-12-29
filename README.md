# Gold Ledger

A black-and-gold asset tracker for a teen learning to invest. It runs in the browser and can be added to an iPhone Home Screen so it works like an app.

**Live app:** https://keepingitstoic.github.io/Gold-Ledger/

## Features

- **Overview page**
  - Total assets, split into cash, stocks and other
  - Pie chart of cash assets and a pie chart of all assets combined
  - Add, edit and delete assets, with radio buttons for the asset type (Cash, Crypto, Real estate, Vehicle, Other)
  - Savings goal bar that counts either all assets or only cash + stocks
- **Stocks by account page**
  - Pie chart of stocks split across Roth IRA, 401(k) and Individual accounts
  - Enter holdings as shares × price or as a total value, and pick the account with radio buttons
  - A short plain-English explanation of each account type
  - Gains & losses against the amount invested, overall, per account and per holding
  - Live prices from [Finnhub](https://finnhub.io) (free API key)

## Install on iPhone

1. Open the live link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Always open the app from the Home Screen icon. On iPhone, the Home Screen app keeps its own data, separate from Safari.

## Live prices

1. Get a free API key at [finnhub.io](https://finnhub.io).
2. In the app, open **Stocks by account**, scroll to **Live prices**, paste the key and tap **Refresh prices**.

The key is saved only in the browser on that device. **Never commit the API key to this repo.** The repo is public, so anyone could see it.

Live prices only update holdings entered as **Shares × price** with a real ticker (for example VTI or AAPL). Funds without a ticker keep the price typed in.

## Brokerage sync (SnapTrade)

The app can pull holdings from a connected brokerage. SnapTrade needs secret keys, so they live in a small private proxy (`worker/`, a Cloudflare Worker), never in this public repo. The proxy is read-only and only answers requests that carry your passphrase.

1. Keys go in `.env.local` for `tools/check-accounts.mjs` (already gitignored). Run `node --env-file=.env.local tools/check-accounts.mjs` to confirm the account shows up.
2. Deploy the proxy from the `worker/` folder:
   ```bash
   cd worker
   npx wrangler deploy
   npx wrangler secret put SNAPTRADE_CLIENT_ID
   npx wrangler secret put SNAPTRADE_CONSUMER_KEY
   npx wrangler secret put APP_PASSPHRASE
   ```
3. In the app, open **Stocks by account**, find **Brokerage sync**, enter the proxy address and passphrase, and tap **Sync holdings**.

Synced holdings are replaced on every sync. Holdings you typed in by hand are never touched.

## Data and privacy

All entries are saved in the browser's local storage on the device. Nothing is sent anywhere except ticker symbols, which go to Finnhub when prices refresh. Clearing Safari's website data erases the entries.

## Tech

Plain HTML (`index.html`), CSS (`styles.css`) and vanilla JavaScript (`app.js`), with no build step or framework. Pie charts are hand-drawn SVG.
