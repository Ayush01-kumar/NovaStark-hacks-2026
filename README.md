# FarePool

FarePool is a responsive group travel coordination prototype for NovaStark Hacks 2026. It supports Supabase email/password sign-up and log-in once project settings are configured; signed-in users can save flyer profile details to Supabase Auth metadata.

> **Prototype notice:** This project does not connect to airline inventory, send quote requests, reserve seats, issue tickets or PNRs, arrange cabs, or collect or move money. Flight options, fares, travelers, pool counts, and wallet activity are sample data. The wallet remains a non-financial preview. Group Desk quote requests are saved as drafts in Supabase for signed-in users; they are not sent to airlines.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 3000 is already in use, Next.js will show the alternate local address in the terminal.

## Group Desk quote draft setup

To persist Group Desk quote requests, apply `supabase/migrations/20261206_group_quote_requests.sql` in the Supabase SQL Editor for your project. The table uses row-level security so signed-in users can only read and create their own requests. Guests can browse the app, but must sign in to save a quote draft.

The savings and perk tiers shown in Group Desk are estimates for the prototype; the airline must confirm final fares, eligibility, and terms.

## App walkthrough

Start at the public landing page (`/`). The quickest presentation path takes about two minutes:

1. **Landing page** (`/`): try the route/date search or use **Explore available pools**.
2. **Explore flights** (`/explore`): search over the bundled global airport directory by city, country, or airport code; adjust the date and time filter; and review indicative planning fares.
3. **My pools** (`/dashboard`): show the group milestones and flight poll. Choose **Preview +3 travelers**, then show the baggage planner, cab interest matching, and conditional perk statuses.
4. **Group desk** (`/group-desk`): choose a pool to see its estimated savings and conditional perks, then save a quote request draft to your signed-in Supabase account. It is not sent to an airline.
5. **Wallet** (`/wallet`): preview the hold and refund states. No payment is taken, and the trip summary is not a ticket or PNR.

The sign-up and log-in screen is at `/auth`. Visitors can browse the landing page, explore routes, and open the preview screens without an account. Sign in only when you want to manage your account profile. Without Supabase project settings, the auth screen explains that account access is unavailable and does not treat a local profile as a signed-in account.

Pool counts and base fares are illustrative. Saved quote request drafts remain available in Supabase after reload.

## Build and run for a presentation

```bash
npm run build
npm run start
```

Then open [http://localhost:3000](http://localhost:3000). Keep the development server running while presenting if you want to use the interactive demo controls; the production server also supports the same demo flow after a successful build.

## Deploy to Vercel

1. Push this repository to GitHub and import it in Vercel.
2. Keep the detected **Next.js** framework preset and default build settings. Vercel detects the `package-lock.json` and installs with npm.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel’s project environment settings if you want sign-up and log-in enabled on the deployed site.
4. Deploy and open the generated URL. Walk through `/`, `/auth`, `/explore`, `/dashboard`, `/group-desk`, and `/wallet` using the app steps above.

The airport autocomplete uses a bundled directory of 4,008 airports with scheduled passenger flights, so airport suggestions do not depend on a live search API. The directory snapshot is from [AirportMiles open data](https://airportmiles.com/data) (CC0, updated November 2026). This directory is for airport selection only; it does not provide live schedules, fares, or seat availability.

The project uses Next.js App Router, React, TypeScript, Tailwind CSS, and Lucide icons. Its build command is `npm run build`.

## Important limitations

- Search results and fares are sample data; there is no live flight API connection.
- Pool membership and votes are in-browser prototype interactions, not shared across devices. Group quote drafts are saved per signed-in Supabase account.
- Sign-up, log-in, and password recovery need Supabase project environment variables and configured email redirect URLs. Public browsing does not require an account.
- The help panel can use Gemini for open-ended answers when `GEMINI_API_KEY` is configured. Without it, it uses a built-in FarePool guide. Do not send passwords, payment details, or identity numbers in chat.
- A prepared group quote is not transmitted to an airline or travel provider.
- Deposit and refund actions are simulations. No payment provider, escrow, wallet balance, or refund is connected.
- Airline group sizes, discounts, baggage rules, seats, lounge access, and other benefits require confirmation from the airline or partner for the specific itinerary.
## Supabase authentication setup

FarePool uses Supabase Auth for email/password registration, login, sessions, and saving flyer profile fields. Copy `.env.example` to `.env.local`, then set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project’s API settings. Restart the Next.js server after changing environment variables.

In Supabase Authentication → URL Configuration, add your local and deployed callback URLs:

- `http://localhost:3000/auth/callback`
- `http://localhost:3000/auth/confirm`
- `https://YOUR_DEPLOYED_DOMAIN/auth/callback`
- `https://YOUR_DEPLOYED_DOMAIN/auth/confirm`

If you turn email confirmation back on, set the **Confirm sign up** email template in Supabase Authentication → Email Templates to use the token-hash confirmation route:

```html
<h2>Confirm your email address</h2>
<p>Follow this link to confirm your email and finish creating your account:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}">Confirm email address</a></p>
```

The app verifies that token on the server and establishes the signed-in session before redirecting to the dashboard. With **Confirm email** turned off, new sign-ups are signed in immediately. The login form includes a **Forgot password?** flow; Supabase's **Reset password** email should keep its standard confirmation URL and redirect back to `/auth/callback`. Profile details are stored in the signed-in user's Supabase Auth metadata. Do not store PAN, passport, or other government ID numbers in this profile.

## FarePool help assistant

The sidebar help chat works without additional setup using a built-in guide. For open-ended Gemini answers, add a server-only `GEMINI_API_KEY` from Google AI Studio to `.env.local` (optionally set `GEMINI_MODEL`, default `gemini-3.8-flash`) and restart Next.js. The browser never receives the API key. When Gemini is enabled, chat messages are sent to Google's Gemini API; the assistant is instructed not to claim that FarePool makes bookings or handles payments.
