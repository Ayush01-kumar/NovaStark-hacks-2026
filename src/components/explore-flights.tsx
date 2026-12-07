"use client";

import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowDownUp, ArrowRight, CalendarDays, Check, Clock3, Info, Luggage, MapPin, Plane, Plus, Search, Sparkles, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { POOLS_UPDATED_EVENT, saveCreatedPool, readCreatedPools, type CreatedPool } from "@/lib/pool-storage";

type FareSource = "sample" | "live" | "created";

type Pool = {
  id: string;
  origin: string;
  destination: string;
  date: string;
  timeRange: string;
  joined: number;
  goal: number;
  sampleFare: number;
  source: FareSource;
  quoteStatus: string;
  mood: "green" | "blue" | "gold";
  baggageKg: number;
};

const samplePools: Pool[] = [
  { id: "pat-del-dec16", origin: "PAT", destination: "DEL", date: "2026-12-16", timeRange: "06:00–11:00", joined: 8, goal: 12, sampleFare: 7850, source: "sample", quoteStatus: "Group quote pending", mood: "blue", baggageKg: 42 },
  { id: "bom-del-morning", origin: "BOM", destination: "DEL", date: "2026-12-18", timeRange: "06:00–11:00", joined: 14, goal: 20, sampleFare: 7850, source: "sample", quoteStatus: "Group quote pending", mood: "green", baggageKg: 42 },
  { id: "bom-del-evening", origin: "BOM", destination: "DEL", date: "2026-12-18", timeRange: "17:00–23:00", joined: 6, goal: 10, sampleFare: 8420, source: "sample", quoteStatus: "Request quote when ready", mood: "blue", baggageKg: 18 },
  { id: "pnq-del-afternoon", origin: "PNQ", destination: "DEL", date: "2026-12-19", timeRange: "11:00–17:00", joined: 8, goal: 10, sampleFare: 6980, source: "sample", quoteStatus: "Group quote pending", mood: "blue", baggageKg: 24 },
  { id: "pat-del-dec20", origin: "PAT", destination: "DEL", date: "2026-12-20", timeRange: "06:00–11:00", joined: 5, goal: 10, sampleFare: 7340, source: "sample", quoteStatus: "Pool forming", mood: "gold", baggageKg: 12 },
  { id: "blr-bom-evening", origin: "BLR", destination: "BOM", date: "2026-12-18", timeRange: "17:00–23:00", joined: 4, goal: 9, sampleFare: 6120, source: "sample", quoteStatus: "Pool forming", mood: "green", baggageKg: 10 },
  { id: "pnq-del-dec19", origin: "PNQ", destination: "DEL", date: "2026-12-19", timeRange: "06:00–11:00", joined: 11, goal: 20, sampleFare: 7190, source: "sample", quoteStatus: "Group quote requested", mood: "green", baggageKg: 33 },
];

type Airport = { code: string; city: string; region: string; country: string; name: string; size: string };

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const readableDate = (value: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));
const formatClock = (value: string) => {
  const [hour = "0", minute = "00"] = value.split(":");
  const hourNumber = Number(hour);
  return `${hourNumber % 12 || 12}:${minute} ${hourNumber < 12 ? "AM" : "PM"}`;
};
const formatClockRange = (value: string) => value.split("–").map((time) => formatClock(time.trim())).join(" – ");
const timeInMinutes = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
};
function timeRangesOverlap(searchFrom: string, searchTo: string, poolRange: string) {
  const [poolFromValue, poolToValue] = poolRange.split("–").map((time) => time.trim());
  let searchFromMinutes = timeInMinutes(searchFrom);
  let searchToMinutes = timeInMinutes(searchTo);
  let poolFromMinutes = timeInMinutes(poolFromValue);
  let poolToMinutes = timeInMinutes(poolToValue);
  if (searchToMinutes <= searchFromMinutes) searchToMinutes += 1440;
  if (poolToMinutes <= poolFromMinutes) poolToMinutes += 1440;
  return [-1440, 0, 1440].some((offset) => poolFromMinutes + offset < searchToMinutes && poolToMinutes + offset > searchFromMinutes);
}
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => countryNames.of(code) ?? code;

function AirportAutocomplete({ label, value, airports, loading, onChange }: { label: string; value: string; airports: Airport[]; loading: boolean; onChange: (code: string) => void }) {
  const selected = airports.find((airport) => airport.code === value);
  const [query, setQuery] = useState(selected ? `${selected.code} · ${selected.city}` : "");
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const suggestions = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return airports.slice(0, 8);
    const terms = normalized.replaceAll(",", " ").split(/\s+/).filter(Boolean);
    return airports.filter((airport) => {
      const searchable = `${airport.code} ${airport.city} ${airport.region} ${airport.country} ${countryName(airport.country)} ${airport.name}`.toLocaleLowerCase();
      return terms.every((term) => searchable.includes(term));
    }).slice(0, 12);
  }, [airports, query]);

  useEffect(() => {
    const selectedAirport = airports.find((airport) => airport.code === value);
    if (selectedAirport) setQuery(`${selectedAirport.code} · ${selectedAirport.city}`);
  }, [airports, value]);

  function choose(airport: Airport) {
    onChange(airport.code);
    setQuery(`${airport.code} · ${airport.city}`);
    setFocused(false);
    setActiveIndex(0);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((current) => (current - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" && focused && suggestions[activeIndex]) {
      event.preventDefault();
      choose(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      setFocused(false);
      setQuery(selected ? `${selected.code} · ${selected.city}` : "");
    }
  }

  const inputId = `${label.toLowerCase()}-airport-input`;
  return (
    <div className="search-field airport-field"><label htmlFor={inputId}>{label}</label><div className="airport-input airport-combobox">
      <MapPin size={16} />
      <input id={inputId} type="text" value={query} onChange={(event) => { setQuery(event.target.value); onChange(""); setFocused(true); setActiveIndex(0); }} onFocus={() => setFocused(true)} onBlur={() => { window.setTimeout(() => setFocused(false), 120); }} onKeyDown={handleKeyDown} role="combobox" aria-label={`${label === "FROM" ? "Origin" : "Destination"} airport`} aria-autocomplete="list" aria-expanded={focused} aria-controls={`${label.toLowerCase()}-airport-options`} placeholder="City or airport code" autoComplete="off" />
      {focused && <div className="airport-suggestions" id={`${label.toLowerCase()}-airport-options`} role="listbox">{loading ? <div className="airport-no-suggestions">Loading airport directory…</div> : suggestions.length ? suggestions.map((airport, index) => <button type="button" role="option" aria-selected={index === activeIndex} className={`airport-suggestion${index === activeIndex ? " highlighted" : ""}`} key={airport.code} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(airport)}><span className="airport-suggestion-code">{airport.code}</span><span className="airport-suggestion-copy"><strong>{airport.city}</strong><small>{[airport.region, countryName(airport.country)].filter(Boolean).join(", ")}</small></span></button>) : <div className="airport-no-suggestions">No matching airport. Try a city name or 3-letter airport code.</div>}</div>}
    </div></div>
  );
}

function SourceLabel({ source }: { source: FareSource }) {
  return <span className={`source-label ${source}`}><i />{source === "live" ? "Live fare" : source === "created" ? "Your pool" : "Sample planning pool"}</span>;
}

function PoolResult({ pool, airports, onJoin, nearby = false }: { pool: Pool; airports: Airport[]; onJoin: (pool: Pool) => void; nearby?: boolean }) {
  const remaining = Math.max(pool.goal - pool.joined, 0);
  const progress = Math.min((pool.joined / pool.goal) * 100, 100);

  return (
    <article className="search-pool-card">
      <div className="search-pool-top">
        <div className={`search-route-icon ${pool.mood}`}><Plane size={17} /></div>
        <div className="search-route"><div className="route-codes"><strong>{pool.origin}</strong><span /><Plane size={14} /><span /><strong>{pool.destination}</strong></div><div className="route-cities"><span>{airports.find((airport) => airport.code === pool.origin)?.city ?? pool.origin}</span><span>{airports.find((airport) => airport.code === pool.destination)?.city ?? pool.destination}</span></div></div>
        <div className="pool-count-pill"><Users size={14} /><strong>{pool.joined}<span>/{pool.goal}</span></strong><small>in this pool</small></div>
      </div>
      <div className="search-pool-meta"><span><CalendarDays size={14} />{readableDate(pool.date)}</span><i /><span><Clock3 size={14} />{formatClockRange(pool.timeRange)}</span></div>
      <div className="search-pool-progress"><div className="search-progress-track"><span style={{ width: `${progress}%` }} /></div><div><span>{remaining ? `${remaining} more to this pool’s goal` : "Pool goal reached"}</span><span>Coordination target</span></div></div>
      <div className="search-pool-bottom">
        <div className="pool-quote-status"><span className={`quote-status-dot ${pool.mood}`} /><div><strong>{pool.quoteStatus}</strong><small>{pool.baggageKg} kg planned in pool · airline terms need confirmation</small></div></div>
        <div className="sample-fare-block"><SourceLabel source={pool.source} />{pool.sampleFare > 0 ? <><strong>{money(pool.sampleFare)}</strong><small>planning estimate · per traveler</small></> : <><strong>Quote pending</strong><small>no airline price confirmed</small></>}</div>
      </div>
      <button className="pool-view-link" type="button" onClick={() => onJoin(pool)}><span>{nearby ? "Join nearby pool" : "Inspect & join pool"}</span><ArrowRight size={15} /></button>
    </article>
  );
}

type InitialSearch = { origin: string; destination: string; date: string; timeFrom: string; timeTo: string };

export function ExploreFlights({ initialSearch }: { initialSearch?: InitialSearch }) {
  const router = useRouter();
  const [airportCatalog, setAirportCatalog] = useState<Airport[]>([]);
  const [createdPools, setCreatedPools] = useState<CreatedPool[]>([]);
  const [airportLoading, setAirportLoading] = useState(true);
  const [origin, setOrigin] = useState(initialSearch?.origin ?? "BOM");
  const [destination, setDestination] = useState(initialSearch?.destination ?? "DEL");
  const [date, setDate] = useState(initialSearch?.date ?? "2026-12-18");
  const [timeFrom, setTimeFrom] = useState(initialSearch?.timeFrom ?? "00:00");
  const [timeTo, setTimeTo] = useState(initialSearch?.timeTo ?? "00:00");
  const [partySize, setPartySize] = useState("1");
  const [baggage, setBaggage] = useState("15");
  const [poolGoal, setPoolGoal] = useState(10);
  const [routeError, setRouteError] = useState("");
  const [filters, setFilters] = useState({ origin: initialSearch?.origin ?? "BOM", destination: initialSearch?.destination ?? "DEL", date: initialSearch?.date ?? "2026-12-18", timeFrom: initialSearch?.timeFrom ?? "00:00", timeTo: initialSearch?.timeTo ?? "00:00" });
  const [searched, setSearched] = useState(Boolean(initialSearch));

  useEffect(() => {
    fetch("/airports.json")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load airport directory");
        return response.json() as Promise<Airport[]>;
      })
      .then((directory) => setAirportCatalog(directory))
      .catch(() => setAirportCatalog([]))
      .finally(() => setAirportLoading(false));
  }, []);

  useEffect(() => {
    const refresh = () => setCreatedPools(readCreatedPools());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(POOLS_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(POOLS_UPDATED_EVENT, refresh);
    };
  }, []);

  const allPools = useMemo<Pool[]>(() => [
    ...samplePools.filter((pool) => !createdPools.some((created) => created.id === pool.id)),
    ...createdPools.map((pool) => ({
      id: pool.id, origin: pool.origin, destination: pool.destination, date: pool.date,
      timeRange: `${pool.timeFrom}–${pool.timeTo}`, joined: pool.joined, goal: pool.goal,
      sampleFare: 0, source: "created" as const, quoteStatus: "Pool open for coordination",
      mood: "green" as const, baggageKg: pool.baggageKg,
    })),
  ], [createdPools]);

  const results = useMemo(() => allPools.filter((pool) =>
    pool.origin === filters.origin &&
    pool.destination === filters.destination &&
    pool.date === filters.date &&
    timeRangesOverlap(filters.timeFrom, filters.timeTo, pool.timeRange),
  ), [allPools, filters]);

  const nearbyPools = useMemo(() => allPools.filter((pool) => {
    if (pool.origin !== filters.origin || pool.destination !== filters.destination || results.some((result) => result.id === pool.id)) return false;
    const dayDistance = Math.abs(Date.parse(`${pool.date}T00:00:00Z`) - Date.parse(`${filters.date}T00:00:00Z`)) / 86400000;
    return dayDistance <= 1;
  }).sort((a, b) => Math.abs(Date.parse(`${a.date}T00:00:00Z`) - Date.parse(`${filters.date}T00:00:00Z`)) - Math.abs(Date.parse(`${b.date}T00:00:00Z`) - Date.parse(`${filters.date}T00:00:00Z`))), [allPools, filters, results]);
  const cityFor = (code: string) => airportCatalog.find((airport) => airport.code === code)?.city ?? code;

  function openPool(pool: Pool, party = Number(partySize)) {
    const existing = createdPools.find((entry) => entry.id === pool.id);
    const [start, end] = pool.timeRange.split("–").map((value) => value.trim());
    const created: CreatedPool = {
      id: pool.id,
      origin: pool.origin,
      destination: pool.destination,
      date: pool.date,
      timeFrom: existing?.timeFrom ?? start,
      timeTo: existing?.timeTo ?? end,
      joined: existing ? existing.joined : pool.joined + Math.max(party, 1),
      goal: pool.goal,
      baggageKg: existing?.baggageKg ?? pool.baggageKg + Math.max(Number(baggage) || 0, 0),
      captain: existing?.captain ?? "You",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    saveCreatedPool(created);
    router.push(`/dashboard?poolId=${encodeURIComponent(created.id)}`);
  }

  function launchPool() {
    const id = `pool-${crypto.randomUUID()}`;
    const pool: CreatedPool = {
      id, origin: filters.origin, destination: filters.destination, date: filters.date,
      timeFrom: filters.timeFrom, timeTo: filters.timeTo,
      joined: Math.min(Math.max(Number(partySize), 1), 25), goal: Math.max(poolGoal, Math.min(Math.max(Number(partySize), 1), 25)),
      baggageKg: Math.max(Number(baggage) || 0, 0), captain: "Ayush Rajput",
      createdAt: new Date().toISOString(),
    };
    saveCreatedPool(pool);
    router.push(`/dashboard?poolId=${encodeURIComponent(pool.id)}`);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!origin || !destination) {
      setRouteError("Choose an airport from the suggestions for both the origin and destination.");
      return;
    }
    if (origin === destination) {
      setRouteError("Choose two different airports for your route.");
      return;
    }
    setRouteError("");
    setPartySize(String(Math.min(Math.max(Number(partySize) || 1, 1), 25)));
    setFilters({ origin, destination, date, timeFrom, timeTo });
    setSearched(true);
  }

  function swapAirports() {
    if (!origin || !destination) return;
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
        <div className="search-card-heading"><div><div className="eyebrow">START WITH THE JOURNEY</div><h2>Where are you headed?</h2></div><div className="search-example-note"><Info size={14} /><span>4,008 global airports</span></div></div>
        <form onSubmit={submitSearch}>
          <div className="search-fields-row">
            <AirportAutocomplete label="FROM" value={origin} airports={airportCatalog} loading={airportLoading} onChange={setOrigin} />
            <button type="button" className="swap-airports" onClick={swapAirports} aria-label="Swap origin and destination"><ArrowDownUp size={15} /></button>
            <AirportAutocomplete label="TO" value={destination} airports={airportCatalog} loading={airportLoading} onChange={setDestination} />
            <label className="search-field date-field"><span>DEPARTURE</span><div className="plain-input"><CalendarDays size={16} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Departure date" /></div></label>
            <label className="search-field time-field"><span>DEPARTURE WINDOW</span><div className="time-range-control"><Clock3 size={15} /><input type="time" value={timeFrom} onChange={(event) => setTimeFrom(event.target.value)} aria-label="Departure window start time" /><span>to</span><input type="time" value={timeTo} onChange={(event) => setTimeTo(event.target.value)} aria-label="Departure window end time" /></div><small className="time-range-hint">Same start and end time means the next day (24 hours).</small></label>
          </div>
          {routeError && <p className="airport-search-error" role="alert">{routeError}</p>}
          <div className="search-options-row">
            <label className="compact-field party-size-field"><Users size={15} /><span>Your party</span><input type="number" inputMode="numeric" min="1" max="25" step="1" value={partySize} onChange={(event) => { const value = event.target.value; setPartySize(value === "" ? "" : String(Math.min(Number(value), 25))); }} onBlur={() => setPartySize(String(Math.min(Math.max(Number(partySize) || 1, 1), 25)))} aria-label="Your party size, from 1 to 25 travelers" /><small>travelers · max 25</small></label>
            <span className="option-divider" />
            <label className="compact-field"><Luggage size={15} /><span>Approx. baggage</span><input type="number" min="0" max="60" value={baggage} onChange={(event) => setBaggage(event.target.value)} aria-label="Approximate baggage weight in kilograms" /><small>kg</small></label>
            <button className="primary-button search-submit" type="submit"><Search size={16} /> Search pools <ArrowRight size={15} /></button>
          </div>
        </form>
      </section>

      <div className="data-source-banner"><div className="data-source-icon"><Info size={16} /></div><div><strong>Indicative planning results</strong><span>Live flight search is not connected. Verify schedules, prices, and availability with the airline before making plans.</span></div><span className="data-source-chip"><i /> PREVIEW</span></div>

      <section className="search-results-section">
        <div className="results-heading"><div><div className="eyebrow">MATCHED FOR YOUR SEARCH</div><h2>{results.length ? `${results.length} ${results.length === 1 ? "pool" : "pools"} to explore` : "No exact pools for this search"}</h2><p>{searched ? `Showing matches for ${filters.origin} → ${filters.destination} · ${readableDate(filters.date)} · ${formatClock(filters.timeFrom)}–${formatClock(filters.timeTo)}${filters.timeTo <= filters.timeFrom ? " next day" : ""}.` : "Explore people traveling on your route and date."}</p></div>{results.length > 0 && <span className="result-count-chip">{results.length} matches</span>}</div>
        {results.length > 0 && <div className="search-results-grid">{results.map((pool) => <PoolResult pool={pool} airports={airportCatalog} key={pool.id} onJoin={openPool} />)}</div>}

        {results.length === 0 && nearbyPools.length > 0 && <div className="nearby-pools-section"><div className="nearby-pools-heading"><div><span className="nearby-eyebrow">FLEXIBLE MATCHES</span><h3>Nearby windows on {filters.origin} → {filters.destination}</h3><p>Same route, with a date within one day of your search.</p></div><span className="nearby-count">{nearbyPools.length} nearby</span></div><div className="search-results-grid">{nearbyPools.map((pool) => <PoolResult pool={pool} airports={airportCatalog} key={pool.id} onJoin={openPool} nearby />)}</div></div>}

        {results.length === 0 && <section className="create-pool-card"><div className="create-pool-copy"><span className="create-pool-eyebrow"><Users size={13} /> START A TRAVEL COHORT</span><h3>Be the first to start {filters.origin} → {filters.destination} on {readableDate(filters.date)}</h3><p>No exact pool is open yet. Create a local planning pool so other travelers using this app can find and join it on this browser.</p><div className="create-pool-route"><span>{filters.origin} · {cityFor(filters.origin)}</span><ArrowRight size={13} /><span>{filters.destination} · {cityFor(filters.destination)}</span><i /> <span>{readableDate(filters.date)}</span><i /> <span>{formatClock(filters.timeFrom)}–{formatClock(filters.timeTo)}{filters.timeTo <= filters.timeFrom ? " next day" : ""}</span><i /> <span>{partySize} starting {Number(partySize) === 1 ? "traveler" : "travelers"} · {baggage || 0} kg planned</span></div><div className="captain-note"><Sparkles size={14} /><span><strong>Cohort captain</strong> — you’ll manage this pool’s invite and travel poll. Airline quotes, fares, perks, and seat requests still need provider confirmation.</span></div></div><div className="create-pool-action"><span className="create-pool-label">COORDINATION TARGET</span><div className="pool-tier-options"><button type="button" className={poolGoal === 10 ? "selected" : ""} onClick={() => setPoolGoal(10)}><strong>10</strong><span>travelers</span></button><button type="button" className={poolGoal === 20 ? "selected" : ""} onClick={() => setPoolGoal(20)}><strong>20</strong><span>travelers</span></button></div><small>Targets organize interest only; airlines decide group booking terms.</small><button type="button" className="primary-button launch-pool-button" onClick={launchPool}><Plus size={16} /> Start this pool <ArrowRight size={15} /></button><span className="pool-local-note">Saved in this browser · no payment or booking</span></div></section>}
      </section>

      <section className="fare-clarity-card"><div className="fare-clarity-icon"><Check size={15} /></div><div><strong>Clear fares, no surprises.</strong><span>These are planning estimates, not bookable fares. Group pricing and airline perks are shown as confirmed only after the airline or partner verifies them.</span></div><div className="fare-clarity-aside"><strong>{partySize}</strong><span>{Number(partySize) === 1 ? "traveler" : "travelers"} in your party</span><i /><strong>{baggage || "0"} kg</strong><span>planned baggage</span></div></section>
    </>
  );
}
