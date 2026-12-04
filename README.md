# FarePool

FarePool is a responsive group travel coordination prototype for NovaStark Hacks 2026. The public landing page introduces the product, the account page previews sign-up and log-in, and the app helps groups explore routes, coordinate preferences, and prepare a quote request.

> **Prototype notice:** This project does not connect to airline inventory, send quote requests, reserve seats, issue tickets or PNRs, arrange cabs, or collect or move money. Flight options, fares, travelers, pool counts, and wallet activity are sample data. The wallet and quote request screens only change local demo state in the browser.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 3000 is already in use, Next.js will show the alternate local address in the terminal.

## App walkthrough

Start at the public landing page (`/`). The quickest presentation path takes about two minutes:

1. **Landing page** (`/`): try the route/date search or use **Explore available pools**.
2. **Explore flights** (`/explore`): search over the bundled global airport directory by city, country, or airport code; adjust the date and time filter; and review indicative planning fares.
3. **My pools** (`/dashboard`): show the group milestones and flight poll. Choose **Preview +3 travelers**, then show the baggage planner, cab interest matching, and conditional perk statuses.
4. **Group desk** (`/group-desk`): prepare a request draft. It stays on the page and is not sent to an airline.
5. **Wallet** (`/wallet`): preview the hold and refund states. No payment is taken, and the trip summary is not a ticket or PNR.

The sign-up and log-in screen is at `/auth`. Its form is a visual flow only: authentication is not connected, and it does not create accounts or store passwords.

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
4. Deploy and open the generated URL. Walk through `/`, `/auth`, `/explore`, `/dashboard`, `/group-desk`, and `/wallet` using the app steps above.

The airport autocomplete uses a bundled directory of 4,008 airports with scheduled passenger flights, so airport suggestions do not depend on a live search API. The directory snapshot is from [AirportMiles open data](https://airportmiles.com/data) (CC0, updated November 2026). This directory is for airport selection only; it does not provide live schedules, fares, or seat availability.

The project uses Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. Its build command is `npm run build`.

## Important limitations

- Search results and fares are sample data; there is no live flight API connection.
- Pool membership, votes, and request statuses are in-browser prototype interactions, not shared across devices.
- Sign-up and log-in screens do not create accounts until an authentication provider is configured.
- A prepared group quote is not transmitted to an airline or travel provider.
- Deposit and refund actions are simulations. No payment provider, escrow, wallet balance, or refund is connected.
- Airline group sizes, discounts, baggage rules, seats, lounge access, and other benefits require confirmation from the airline or partner for the specific itinerary.
