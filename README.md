# FarePool

FarePool is a responsive group travel coordination prototype for NovaStark Hacks 2026. It helps a group compare sample flight options, coordinate preferences, and prepare a group quote request for review.

> **Prototype notice:** This project does not connect to airline inventory, send quote requests, reserve seats, issue tickets or PNRs, arrange cabs, or collect or move money. Flight options, fares, travelers, pool counts, and wallet activity are sample data. The wallet and quote request screens only change local demo state in the browser.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 3000 is already in use, Next.js will show the alternate local address in the terminal.

## Demo walkthrough

The quickest presentation path takes about two minutes:

1. **Explore flights** (`/explore`): search a route and date, adjust the time filter, and point out the sample-data label on results.
2. **My pools** (`/`): show the pool milestones and flight poll. Choose **Simulate +3 flyers** to demonstrate the progress update, then show the baggage planner, cab interest matching, and conditional perk statuses.
3. **Group desk** (`/group-desk`): select a pool and choose **Prepare quote request**. Use a demo email such as `demo@example.com`, then create the request. The resulting status says **Prepared locally · not sent**; no airline receives it.
4. **Demo wallet** (`/wallet`): choose **Simulate refundable hold**, then **Simulate pool expiry & refund**. The ledger and pass update to show the demo states. No payment is taken, and the pass is not a ticket or PNR.

All displayed counts and request IDs are illustrative. The page state resets when you reload.

## Build and run for a presentation

```bash
npm run build
npm run start
```

Then open [http://localhost:3000](http://localhost:3000). Keep the development server running while presenting if you want to use the interactive demo controls; the production server also supports the same demo flow after a successful build.

## Deploy to Vercel

1. Push this repository to GitHub and import it in Vercel.
2. Keep the detected **Next.js** framework preset and default build settings. Vercel detects the `package-lock.json` and installs with npm.
3. Add no environment variables for this prototype; it has no API keys or live service connections.
4. Deploy and open the generated URL. Walk through `/explore`, `/`, `/group-desk`, and `/wallet` using the demo steps above.

The project uses Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. Its build command is `npm run build`.

## Important limitations

- Search results and fares are sample data; there is no live flight API connection.
- Pool membership, votes, and request statuses are in-browser prototype interactions, not shared across devices.
- A prepared group quote is not transmitted to an airline or travel provider.
- Deposit and refund actions are simulations. No payment provider, escrow, wallet balance, or refund is connected.
- Airline group sizes, discounts, baggage rules, seats, lounge access, and other benefits require confirmation from the airline or partner for the specific itinerary.
