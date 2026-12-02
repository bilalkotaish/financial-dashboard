# Storeflow

Storeflow is a MERN starter dashboard for a phone shop and money-transfer business. The React app is in `frontend/`; the Express API and MongoDB models are in `backend/`.

## Run locally

1. Install Node.js 20 or newer and MongoDB.
2. Run `npm install`.
3. Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`.
4. Start MongoDB, then run `npm run dev`.
5. Open `http://localhost:5173`. Create an account, or select **Explore with sample data** to preview the interface.

The UI demo uses browser memory only; demo entries are not sent to the API. Registered accounts store entries in MongoDB. API routes are under `/api`.

## Deploy to Vercel and Render

This repository is configured as a single project deployed as two services:

- **Render:** deploy the repository root as a Node web service. Use `npm ci` as the build command and `npm start` as the start command. The included `render.yaml` defines the service and its health check.
- **Vercel:** import the same repository with the project root set to the repository root. It uses `npm run build` and publishes `frontend/dist` as configured in `vercel.json`.

Configure these values in the Render service's environment settings. Do not commit them:

- `MONGODB_URI`: your MongoDB connection string.
- `JWT_SECRET`: a long, random secret.
- `CLIENT_ORIGIN`: the exact Vercel site origin, such as `https://your-project.vercel.app` (no trailing slash). Multiple exact origins can be comma-separated.

Set `VITE_API_URL` in Vercel to the Render service origin, such as `https://your-api.onrender.com` (no `/api` suffix). Vite embeds this value during the build, so redeploy Vercel after changing it. The Vercel site origin must also be set in Render's `CLIENT_ORIGIN`. Render supplies `PORT` automatically. Ensure your MongoDB network access rules allow connections from the Render service.

## Current scope

- Dashboard with account balances, cash-flow visual, recent transactions, estimated monthly totals, and commissions.
- Separate Whish (account, system, drawer), phone services (Alfa, MTC / touch, Katsh account, Katsh reseller, and Katsh drawer cash), shop debts (phones / accessories), expenses, and reports views.
- USD and LBP transaction entry, including incoming / outgoing direction, applicable service commission, customer or supplier, and paid / owed status.
- Opening account balances and one-click debt settlement.
- Paid USD Alfa/MTC airtime sales add 1.10 times the sale amount to the Katsh drawer; this applies to new sales and does not revalue existing history.
- New incoming LBP account transactions convert at 89,500 LBP per USD: the selected account gains the rounded USD equivalent and Katsh reseller loses the same amount. Existing LBP records are not recalculated.
- New paid deposits to Whish account/system debit the Whish drawer by the same USD value; LBP deposits use the 89,500 rate and debit Whish drawer instead of Katsh reseller.
- Daily opening and closing USD counts with per-account shortage / surplus checks; Katsh reseller counts can be negative. Use the date picker or day navigation to review saved balances and that date's transactions across months; historical records are read-only and transactions are never cleared on rollover.
- JWT-protected transaction endpoints and password hashing.

Amounts in different currencies are intentionally not converted or combined. The current dashboard summary and balance cards display USD entries; LBP entries remain recorded on the transaction list until a business exchange rate is configured.
Estimated profit is calculated as paid phone/accessory sales plus paid commissions, minus phone/accessory purchases and recorded business expenses. Transfer and phone-service principal amounts are tracked as cash flow, not treated as profit. Opening balances are USD-denominated.

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/entries` (optional `date=YYYY-MM-DD` and `timezoneOffsetMinutes` filters), `POST /api/entries`, `PATCH /api/entries/:id/settle`, `DELETE /api/entries/:id`
- `PATCH /api/accounts/opening-balances`
- `GET /api/daily-records`, `POST /api/daily-records/open`, `POST /api/daily-records/close`
- `GET /api/summary`
