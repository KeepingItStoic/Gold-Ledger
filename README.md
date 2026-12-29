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

## Data and privacy

All entries are saved in the browser's local storage on the device. Nothing is sent anywhere except ticker symbols, which go to Finnhub when prices refresh. Clearing Safari's website data erases the entries.

## Tech

Plain HTML (`index.html`), CSS (`styles.css`) and vanilla JavaScript (`app.js`), with no build step or framework. Pie charts are hand-drawn SVG.
