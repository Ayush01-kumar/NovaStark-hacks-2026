"use client";

import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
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
  { code: "AGR", city: "Agra", region: "Uttar Pradesh, India" },
  { code: "AMD", city: "Ahmedabad", region: "Gujarat, India" },
  { code: "ATQ", city: "Amritsar", region: "Punjab, India" },
  { code: "BBI", city: "Bhubaneswar", region: "Odisha, India" },
  { code: "BDQ", city: "Vadodara", region: "Gujarat, India" },
  { code: "BEK", city: "Bareilly", region: "Uttar Pradesh, India" },
  { code: "BHO", city: "Bhopal", region: "Madhya Pradesh, India" },
  { code: "BHU", city: "Bhavnagar", region: "Gujarat, India" },
  { code: "BKB", city: "Bikaner", region: "Rajasthan, India" },
  { code: "BLR", city: "Bengaluru", region: "Karnataka, India" },
  { code: "BOM", city: "Mumbai", region: "Maharashtra, India" },
  { code: "CCJ", city: "Kozhikode", region: "Kerala, India" },
  { code: "CCU", city: "Kolkata", region: "West Bengal, India" },
  { code: "CJB", city: "Coimbatore", region: "Tamil Nadu, India" },
  { code: "COK", city: "Kochi", region: "Kerala, India" },
  { code: "DED", city: "Dehradun", region: "Uttarakhand, India" },
  { code: "DEL", city: "New Delhi", region: "Delhi, India" },
  { code: "DHM", city: "Dharamshala", region: "Himachal Pradesh, India" },
  { code: "DIB", city: "Dibrugarh", region: "Assam, India" },
  { code: "DMU", city: "Dimapur", region: "Nagaland, India" },
  { code: "GAU", city: "Guwahati", region: "Assam, India" },
  { code: "GAY", city: "Gaya", region: "Bihar, India" },
  { code: "GOI", city: "Goa (Dabolim)", region: "Goa, India" },
  { code: "GOX", city: "Goa (Manohar International)", region: "Goa, India" },
  { code: "HYD", city: "Hyderabad", region: "Telangana, India" },
  { code: "IDR", city: "Indore", region: "Madhya Pradesh, India" },
  { code: "IMF", city: "Imphal", region: "Manipur, India" },
  { code: "ISK", city: "Nashik", region: "Maharashtra, India" },
  { code: "IXA", city: "Agartala", region: "Tripura, India" },
  { code: "IXB", city: "Bagdogra", region: "West Bengal, India" },
  { code: "IXC", city: "Chandigarh", region: "Chandigarh, India" },
  { code: "IXD", city: "Prayagraj", region: "Uttar Pradesh, India" },
  { code: "IXE", city: "Mangaluru", region: "Karnataka, India" },
  { code: "IXG", city: "Belagavi", region: "Karnataka, India" },
  { code: "IXJ", city: "Jammu", region: "Jammu and Kashmir, India" },
  { code: "IXL", city: "Leh", region: "Ladakh, India" },
  { code: "IXM", city: "Madurai", region: "Tamil Nadu, India" },
  { code: "IXR", city: "Ranchi", region: "Jharkhand, India" },
  { code: "IXS", city: "Silchar", region: "Assam, India" },
  { code: "IXU", city: "Chhatrapati Sambhajinagar", region: "Maharashtra, India" },
  { code: "IXY", city: "Kandla", region: "Gujarat, India" },
  { code: "IXZ", city: "Port Blair", region: "Andaman and Nicobar Islands, India" },
  { code: "JAI", city: "Jaipur", region: "Rajasthan, India" },
  { code: "JDH", city: "Jodhpur", region: "Rajasthan, India" },
  { code: "JGA", city: "Jamnagar", region: "Gujarat, India" },
  { code: "JLR", city: "Jabalpur", region: "Madhya Pradesh, India" },
  { code: "JRH", city: "Jorhat", region: "Assam, India" },
  { code: "KNU", city: "Kanpur", region: "Uttar Pradesh, India" },
  { code: "LKO", city: "Lucknow", region: "Uttar Pradesh, India" },
  { code: "MAA", city: "Chennai", region: "Tamil Nadu, India" },
  { code: "NAG", city: "Nagpur", region: "Maharashtra, India" },
  { code: "PAT", city: "Patna", region: "Bihar, India" },
  { code: "PBD", city: "Porbandar", region: "Gujarat, India" },
  { code: "PGH", city: "Pantnagar", region: "Uttarakhand, India" },
  { code: "PNQ", city: "Pune", region: "Maharashtra, India" },
  { code: "RAJ", city: "Rajkot", region: "Gujarat, India" },
  { code: "RPR", city: "Raipur", region: "Chhattisgarh, India" },
  { code: "SAG", city: "Shirdi", region: "Maharashtra, India" },
  { code: "SXR", city: "Srinagar", region: "Jammu and Kashmir, India" },
  { code: "TCR", city: "Thoothukudi", region: "Tamil Nadu, India" },
  { code: "TIR", city: "Tirupati", region: "Andhra Pradesh, India" },
  { code: "TRV", city: "Thiruvananthapuram", region: "Kerala, India" },
  { code: "UDR", city: "Udaipur", region: "Rajasthan, India" },
  { code: "VGA", city: "Vijayawada", region: "Andhra Pradesh, India" },
  { code: "VNS", city: "Varanasi", region: "Uttar Pradesh, India" },
  { code: "VTZ", city: "Visakhapatnam", region: "Andhra Pradesh, India" },
  { code: "AUH", city: "Abu Dhabi", region: "United Arab Emirates" },
  { code: "BKK", city: "Bangkok", region: "Thailand" },
  { code: "CDG", city: "Paris", region: "France" },
  { code: "CMB", city: "Colombo", region: "Sri Lanka" },
  { code: "DOH", city: "Doha", region: "Qatar" },
  { code: "DXB", city: "Dubai", region: "United Arab Emirates" },
  { code: "FRA", city: "Frankfurt", region: "Germany" },
  { code: "HKG", city: "Hong Kong", region: "Hong Kong" },
  { code: "IST", city: "Istanbul", region: "Türkiye" },
  { code: "KTM", city: "Kathmandu", region: "Nepal" },
  { code: "KUL", city: "Kuala Lumpur", region: "Malaysia" },
  { code: "LHR", city: "London", region: "United Kingdom" },
  { code: "MCT", city: "Muscat", region: "Oman" },
  { code: "MEL", city: "Melbourne", region: "Australia" },
  { code: "SIN", city: "Singapore", region: "Singapore" },
  { code: "SYD", city: "Sydney", region: "Australia" },
  { code: "YYZ", city: "Toronto", region: "Canada" },
];

const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
const readableDate = (value: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`));

function AirportAutocomplete({ label, value, onChange }: { label: string; value: string; onChange: (code: string) => void }) {
  const selected = airports.find((airport) => airport.code === value);
  const [query, setQuery] = useState(selected ? `${selected.code} · ${selected.city}` : "");
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const suggestions = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return airports.slice(0, 8);
    return airports.filter((airport) => `${airport.code} ${airport.city} ${airport.region}`.toLocaleLowerCase().includes(normalized)).slice(0, 8);
  }, [query]);

  useEffect(() => {
    const selectedAirport = airports.find((airport) => airport.code === value);
    if (selectedAirport) setQuery(`${selectedAirport.code} · ${selectedAirport.city}`);
  }, [value]);

  function choose(airport: (typeof airports)[number]) {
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
      {focused && <div className="airport-suggestions" id={`${label.toLowerCase()}-airport-options`} role="listbox">{suggestions.length ? suggestions.map((airport, index) => <button type="button" role="option" aria-selected={index === activeIndex} className={`airport-suggestion${index === activeIndex ? " highlighted" : ""}`} key={airport.code} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(airport)}><span className="airport-suggestion-code">{airport.code}</span><span className="airport-suggestion-copy"><strong>{airport.city}</strong><small>{airport.region}</small></span></button>) : <div className="airport-no-suggestions">No matching airport. Try a city name or 3-letter airport code.</div>}</div>}
    </div></div>
  );
}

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
  const [routeError, setRouteError] = useState("");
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
    if (!origin || !destination) {
      setRouteError("Choose an airport from the suggestions for both the origin and destination.");
      return;
    }
    if (origin === destination) {
      setRouteError("Choose two different airports for your route.");
      return;
    }
    setRouteError("");
    setFilters({ origin, destination, date, timeWindow });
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
        <div className="search-card-heading"><div><div className="eyebrow">START WITH THE JOURNEY</div><h2>Where are you headed?</h2></div><div className="search-example-note"><Info size={14} /><span>Route & date search</span></div></div>
        <form onSubmit={submitSearch}>
          <div className="search-fields-row">
            <AirportAutocomplete label="FROM" value={origin} onChange={setOrigin} />
            <button type="button" className="swap-airports" onClick={swapAirports} aria-label="Swap origin and destination"><ArrowDownUp size={15} /></button>
            <AirportAutocomplete label="TO" value={destination} onChange={setDestination} />
            <label className="search-field date-field"><span>DEPARTURE</span><div className="plain-input"><CalendarDays size={16} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-label="Departure date" /></div></label>
            <label className="search-field time-field"><span>TIME WINDOW</span><div className="plain-input"><Clock3 size={16} /><select value={timeWindow} onChange={(event) => setTimeWindow(event.target.value as TimeWindow | "Any time")} aria-label="Time window"><option>Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div></label>
          </div>
          {routeError && <p className="airport-search-error" role="alert">{routeError}</p>}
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
