"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowDownUp, ArrowRight, CalendarDays, Check, Clock3, Info, Luggage, MapPin, Plane, Search, Users } from "lucide-react";
import Link from "next/link";

type TimeWindow = "Morning" | "Afternoon" | "Evening";
type FareSource = "sample" | "live";

type Pool = {
  id: string;
  origin: string;
  destination: string;
  date: string;
  timeWindow: TimeWindow;
  timeRange: string;
  joined: number;
  goal: number;
  sampleFare: number;
  source: FareSource;
  quoteStatus: string;
  mood: "green" | "blue" | "gold";
};

const samplePools: Pool[] = [
  { id: "pat-del-morning", origin: "PAT", destination: "DEL", date: "2026-12-16", timeWindow: "Morning", timeRange: "06:00–11:00", joined: 8, goal: 12, sampleFare: 7850, source: "sample", quoteStatus: "Group quote pending", mood: "blue" },
  { id: "bom-del-morning", origin: "BOM", destination: "DEL", date: "2026-12-18", timeWindow: "Morning", timeRange: "06:00–11:00", joined: 14, goal: 20, sampleFare: 7850, source: "sample", quoteStatus: "Group quote pending", mood: "green" },
  { id: "bom-del-evening", origin: "BOM", destination: "DEL", date: "2026-12-18", timeWindow: "Evening", timeRange: "17:00–23:00", joined: 6, goal: 10, sampleFare: 8420, source: "sample", quoteStatus: "Request quote when ready", mood: "blue" },
  { id: "pnq-del-afternoon", origin: "PNQ", destination: "DEL", date: "2026-12-19", timeWindow: "Afternoon", timeRange: "11:00–17:00", joined: 8, goal: 10, sampleFare: 6980, source: "sample", quoteStatus: "Group quote pending", mood: "blue" },
  { id: "pat-del-morning", origin: "PAT", destination: "DEL", date: "2026-12-20", timeWindow: "Morning", timeRange: "06:00–11:00", joined: 5, goal: 10, sampleFare: 7340, source: "sample", quoteStatus: "Pool forming", mood: "gold" },
  { id: "blr-bom-evening", origin: "BLR", destination: "BOM", date: "2026-12-18", timeWindow: "Evening", timeRange: "17:00–23:00", joined: 4, goal: 9, sampleFare: 6120, source: "sample", quoteStatus: "Pool forming", mood: "green" },
  { id: "pnq-del-morning", origin: "PNQ", destination: "DEL", date: "2026-12-19", timeWindow: "Morning", timeRange: "06:00–11:00", joined: 11, goal: 20, sampleFare: 7190, source: "sample", quoteStatus: "Group quote requested", mood: "green" },
];

const airports = [
  { code: "BOM", city: "Mumbai" },
  { code: "DEL", city: "New Delhi" },
  { code: "PNQ", city: "Pune" },
  { code: "PAT", city: "Patna" },
  { code: "BLR", city: "Bengaluru" },
];

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const readableDate = (value: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));

function SourceLabel({ source }: { source: FareSource }) {
  return <span className={`source-label ${source}`}><i />{source === "live" ? "Live fare" : "Planning estimate"}</span>;
}

function PoolResult({ pool }: { pool: Pool }) {
  const remaining = Math.max(pool.goal - pool.joined, 0);
  const progress = Math.min((pool.joined / pool.goal) * 100, 100);

  return (
    <article className="search-pool-card">
      <div className="search-pool-top">
        <div className={`search-route-icon ${pool.mood}`}><Plane size={17} /></div>
        <div className="search-route"><div className="route-codes"><strong>{pool.origin}</strong><span /><Plane size={14} /><span /><strong>{pool.destination}</strong></div><div className="route-cities"><span>{airports.find((airport) => airport.code === pool.origin)?.city}</span><span>{airports.find((airport) => airport.code === pool.destination)?.city}</span></div></div>
        <div className="pool-count-pill"><Users size={14} /><strong>{pool.joined}<span>/{pool.goal}</span></strong><small>in this pool</small></div>
      </div>
      <div className="search-pool-meta"><span><CalendarDays size={14} />{readableDate(pool.date)}</span><i /><span><Clock3 size={14} />{pool.timeWindow} · {pool.timeRange}</span></div>
      <div className="search-pool-progress"><div className="search-progress-track"><span style={{ width: `${progress}%` }} /></div><div><span>{remaining ? `${remaining} more to this pool’s goal` : "Pool goal reached"}</span><span>Coordination target</span></div></div>
      <div className="search-pool-bottom">
        <div className="pool-quote-status"><span className={`quote-status-dot ${pool.mood}`} /><div><strong>{pool.quoteStatus}</strong><small>Airline terms and price require confirmation</small></div></div>
        <div className="sample-fare-block"><SourceLabel source={pool.source} /><strong>{money(pool.sampleFare)}</strong><small>per traveler · one way</small></div>
      </div>
      <Link className="pool-view-link" href="/dashboard"><span>View pool overview</span><ArrowRight size={15} /></Link>
    </article>
  );
}

type InitialSearch = { origin: string; destination: string; date: string; timeWindow: TimeWindow | "Any time" };

export function ExploreFlights({ initialSearch }: { initialSearch?: InitialSearch }) {
  const [origin, setOrigin] = useState(initialSearch?.origin ?? "BOM");
  const [destination, setDestination] = useState(initialSearch?.destination ?? "DEL");
  const [date, setDate] = useState(initialSearch?.date ?? "2026-12-18");
  const [timeWindow, setTimeWindow] = useState<TimeWindow | "Any time">(initialSearch?.timeWindow ?? "Morning");
  const [partySize, setPartySize] = useState("1");
  const [baggage, setBaggage] = useState("15");
  const [filters, setFilters] = useState({ origin: initialSearch?.origin ?? "BOM", destination: initialSearch?.destination ?? "DEL", date: initialSearch?.date ?? "2026-12-18", timeWindow: initialSearch?.timeWindow ?? "Morning" });
  const [searched, setSearched] = useState(Boolean(initialSearch));

  const results = useMemo(() => samplePools.filter((pool) =>
    pool.origin === filters.origin &&
    pool.destination === filters.destination &&
    pool.date === filters.date &&
    (filters.timeWindow === "Any time" || pool.timeWindow === filters.timeWindow),
  ), [filters]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({ origin, destination, date, timeWindow });
    setSearched(true);
  }

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
  }

  return (
    <>
      <div className="explore-page-heading">
        <div><div className="eyebrow">FIND YOUR PEOPLE</div><h1>Explore flights <span>together.</span></h1><p>Search your route and see who’s already planning to travel around the same time.</p></div>
        <div className="explore-trust-note"><MapPin size={15} /><span>Built around your route,<br />date, and travel window</span></div>
      </div>

      <section className="card flight-search-card">
        <div className="search-card-heading"><div><div className="eyebrow">START WITH THE JOURNEY</div><h2>Where are you headed?</h2></div><div className="search-example-note"><Info size={14} /><span>Route & date search</span></div></div>
        <form onSubmit={submitSearch}>
          <div className="search-fields-row">
            <label className="search-field airport-field"><span>FROM</span><div className="airport-input"><MapPin size={16} /><select value={origin} onChange={(event) => setOrigin(event.target.value)} aria-label="Origin airport">{airports.map((airport) => <option value={airport.code} key={airport.code}>{airport.code} · {airport.city}</option>)}</select></div></label>
            <button type="button" className="swap-airports" onClick={swapAirports} aria-label="Swap origin and destination"><ArrowDownUp size={15} /></button>
            <label className="search-field airport-field"><span>TO</span><div className="airport-input"><MapPin size={16} /><select value={destination} onChange={(event) => setDestination(event.target.value)} aria-label="Destination airport">{airports.map((airport) => <option value={airport.code} key={airport.code}>{airport.code} · {airport.city}</option>)}</select></div></label>
            <label className="search-field date-field"><span>DEPARTURE</span><div className="plain-input"><CalendarDays size={16} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Departure date" /></div></label>
            <label className="search-field time-field"><span>TIME WINDOW</span><div className="plain-input"><Clock3 size={16} /><select value={timeWindow} onChange={(event) => setTimeWindow(event.target.value as TimeWindow | "Any time")} aria-label="Time window"><option>Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div></label>
          </div>
          <div className="search-options-row">
            <label className="compact-field"><Users size={15} /><span>Your party</span><select value={partySize} onChange={(event) => setPartySize(event.target.value)} aria-label="Your party size">{[1, 2, 3, 4].map((n) => <option value={n} key={n}>{n} {n === 1 ? "traveler" : "travelers"}</option>)}</select></label>
            <span className="option-divider" />
            <label className="compact-field"><Luggage size={15} /><span>Approx. baggage</span><input type="number" min="0" max="60" value={baggage} onChange={(event) => setBaggage(event.target.value)} aria-label="Approximate baggage weight in kilograms" /><small>kg</small></label>
            <button className="primary-button search-submit" type="submit"><Search size={16} /> Search pools <ArrowRight size={15} /></button>
          </div>
        </form>
      </section>

      <div className="data-source-banner"><div className="data-source-icon"><Info size={16} /></div><div><strong>Indicative planning results</strong><span>Live flight search is not connected. Verify schedules, prices, and availability with the airline before making plans.</span></div><span className="data-source-chip"><i /> PREVIEW</span></div>

      <section className="search-results-section">
        <div className="results-heading"><div><div className="eyebrow">MATCHED FOR YOUR SEARCH</div><h2>{results.length ? `${results.length} ${results.length === 1 ? "pool" : "pools"} to explore` : "No pools match those details yet"}</h2><p>{searched ? `Showing matches for ${filters.origin} → ${filters.destination} · ${readableDate(filters.date)} · ${filters.timeWindow === "Any time" ? "any time" : filters.timeWindow.toLowerCase()}.` : "Explore people traveling on your route and date."}</p></div>{results.length > 0 && <span className="result-count-chip">{results.length} matches</span>}</div>
        {results.length > 0 ? <div className="search-results-grid">{results.map((pool) => <PoolResult pool={pool} key={pool.id} />)}</div> : <div className="empty-search-state"><div className="empty-search-icon"><Search size={21} /></div><div><strong>No pools for this search</strong><span>Try another date or time window. You can still create a pool for your trip in a later step.</span></div></div>}
      </section>

      <section className="fare-clarity-card"><div className="fare-clarity-icon"><Check size={15} /></div><div><strong>Clear fares, no surprises.</strong><span>These are planning estimates, not bookable fares. Group pricing and airline perks are shown as confirmed only after the airline or partner verifies them.</span></div><div className="fare-clarity-aside"><strong>{partySize}</strong><span>{Number(partySize) === 1 ? "traveler" : "travelers"} in your party</span><i /><strong>{baggage || "0"} kg</strong><span>planned baggage</span></div></section>
    </>
  );
}
