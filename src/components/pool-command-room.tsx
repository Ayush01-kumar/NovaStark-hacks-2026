"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Bus,
  Check,
  Copy,
  ChevronRight,
  Clock3,
  MapPin,
  Plane,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
  WalletCards,
} from "lucide-react";
import { PerksOffers } from "@/components/perks-offers";
import { readCreatedPools, saveCreatedPool, type CreatedPool } from "@/lib/pool-storage";

const milestones = [
  { count: 4, label: "Pool started", helper: "Coordination opens" },
  { count: 10, label: "Quote request", helper: "Check airline terms" },
  { count: 15, label: "Review offers", helper: "If available" },
  { count: 20, label: "Group target", helper: "Coordination" },
];

const initialFlights = [
  { id: "early", airline: "Airline option A", time: "08:30", route: "BOM → DEL", duration: "06:00–11:00 AM", votes: 7 },
  { id: "mid", airline: "Airline option B", time: "09:45", route: "BOM → DEL", duration: "06:00–11:00 AM", votes: 4 },
  { id: "late", airline: "Airline option C", time: "10:50", route: "BOM → DEL", duration: "06:00–11:00 AM", votes: 3 },
];

const roster = [
  { initials: "NK", name: "Nisha K.", detail: "Pune · joined today", color: "lavender" },
  { initials: "RM", name: "Rohan M.", detail: "Mumbai · joined yesterday", color: "blue" },
  { initials: "AS", name: "Aarav S.", detail: "Bengaluru · joined yesterday", color: "green" },
];

function ProgressCard({ joined, target, onSimulate }: { joined: number; target: number; onSimulate: () => void }) {
  const activeMilestones = target === 10 ? milestones.filter((milestone) => milestone.count <= 10) : milestones;
  const percent = Math.min((joined / target) * 100, 100);
  const nextMilestone = activeMilestones.find((milestone) => milestone.count > joined);

  return (
    <section className="card command-progress-card">
      <div className="command-card-heading">
        <div><div className="eyebrow"><span className="live-dot" /> POOL MOMENTUM</div><h2>Every traveler moves the plan forward.</h2><p>Milestones help coordinate the group. Airline perks still depend on confirmed terms.</p></div>
        <button className="simulate-button" onClick={onSimulate} disabled={joined >= target}><Sparkles size={15} />{joined >= target ? "Group target reached" : "Preview +3 travelers"}</button>
      </div>
      <div className="command-progress-stats"><div><strong>{joined}<span>/{target}</span></strong><small>travelers in this pool</small></div></div>
      <div className="milestone-track-wrap command-track-wrap"><div className="milestone-track"><span className="track-progress" style={{ width: `${percent}%` }} /></div><div className="milestone-nodes command-milestones">{activeMilestones.map((milestone) => { const done = joined >= milestone.count; const current = !done && nextMilestone?.count === milestone.count; return <div className={`milestone-node${done ? " done" : ""}${current ? " current" : ""}`} key={milestone.count}><div className="node-dot">{done ? <Check size={12} /> : current ? <span /> : null}</div><strong>{milestone.count} <small>travelers</small></strong><span>{milestone.label}</span></div>; })}</div></div>
      <div className="command-progress-foot"><span><InfoMark /> Group targets help coordinate interest; airlines set their own group fare conditions.</span><span>{nextMilestone ? `${nextMilestone.count - joined} to next milestone` : "Goal reached"}</span></div>
    </section>
  );
}

function InfoMark() {
  return <span className="info-mark">i</span>;
}

function FlightPoll({ route, timeRange, travelers, custom }: { route: string; timeRange: string; travelers: number; custom: boolean }) {
  const [flights, setFlights] = useState(initialFlights);
  const [myVote, setMyVote] = useState<string | null>(null);
  useEffect(() => {
    setFlights(custom ? [{ id: "window", airline: "Your selected travel window", time: "Planning window", route, duration: timeRange, votes: travelers }] : initialFlights);
    setMyVote(null);
  }, [custom, route, timeRange, travelers]);
  const totalVotes = flights.reduce((sum, flight) => sum + flight.votes, 0);

  function voteFor(id: string) {
    setFlights((current) => current.map((flight) => {
      const hadMyVote = myVote === flight.id;
      if (flight.id === myVote) return { ...flight, votes: Math.max(flight.votes - 1, 0) };
      if (flight.id === id) return { ...flight, votes: flight.votes + 1 };
      return hadMyVote ? flight : flight;
    }));
    setMyVote((current) => current === id ? null : id);
  }

  return (
    <section className="card poll-card">
      <div className="card-heading-row"><div><div className="eyebrow">GROUP FLIGHT POLL</div><h3>Which time works for you?</h3></div><div className="round-icon blue"><Vote size={16} /></div></div>
      <div className="demo-data-callout"><InfoMark /> {custom ? "Your selected time is a planning preference, not a confirmed flight schedule." : "Flight schedules and seats require airline confirmation."}</div>
      <div className="flight-options">{flights.map((flight) => { const selected = myVote === flight.id; const share = totalVotes ? Math.round((flight.votes / totalVotes) * 100) : 0; return <button className={`flight-option${selected ? " voted" : ""}`} onClick={() => voteFor(flight.id)} key={flight.id} aria-pressed={selected}><span className="flight-option-radio">{selected && <Check size={11} />}</span><span className="flight-option-main"><strong>{flight.time}</strong><span>{flight.airline} · {flight.duration}</span><i><b style={{ width: `${share}%` }} /></i></span><span className="flight-vote-count"><strong>{flight.votes}</strong><small>{share}%</small></span></button>; })}</div>
      <div className="poll-footer"><span>{totalVotes} votes</span><span>{myVote ? "Your vote is saved for this session" : "Select an option to vote"}</span></div>
    </section>
  );
}

function BaggagePlanner({ travelers, initialBaggage }: { travelers: number; initialBaggage: number }) {
  const [yourBag, setYourBag] = useState("15");
  const [declared, setDeclared] = useState(initialBaggage);
  const [added, setAdded] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);

  function addPlan() {
    const weight = Number(yourBag);
    if (!Number.isFinite(weight) || weight < 0 || weight > 60) return;
    if (!added) setDeclared((current) => current + weight);
    setAdded(true);
  }

  return (
    <section className="card planner-card">
      <div className="card-heading-row"><div><div className="eyebrow">BAGGAGE PLANNER</div><h3>Plan before the airport</h3></div><div className="round-icon green"><BriefcaseBusiness size={16} /></div></div>
      <div className="baggage-planner-summary"><div><strong>{declared}<small> kg</small></strong><span>planned by pool members</span></div><div className="baggage-planner-people"><Users size={14} /><strong>{travelers}</strong><span>travelers</span></div></div>
      <div className="weight-bar planner-weight-bar"><span style={{ width: `${Math.min((declared / (travelers * 15 || 15)) * 100, 100)}%` }} /></div>
      <div className="weight-caption"><span>Declared bag weight</span><span>Planning total · not allowance</span></div>
      <div className="your-bag-row"><label htmlFor="your-bag-weight">Your estimated checked bag</label><div className="weight-input-wrap"><input id="your-bag-weight" type="number" min="0" max="60" value={yourBag} onChange={(event) => { setYourBag(event.target.value); setAdded(false); }} /><span>kg</span></div><button className="small-action" onClick={addPlan}><Plus size={13} />{added ? "Added" : "Add plan"}</button></div>
      <button className="policy-expand" onClick={() => setShowPolicy((value) => !value)} aria-expanded={showPolicy}><ShieldCheck size={14} /><span>How allowance sharing works</span><ChevronRight size={14} className={showPolicy ? "rotate" : ""} /></button>
      {showPolicy && <p className="policy-detail">FarePool uses this as a planning list only. Allowance sharing is shown as available only when the airline permits it for passengers on the same booking.</p>}
    </section>
  );
}

function CabMatching({ joined, destination }: { joined: number; destination: string }) {
  const [interested, setInterested] = useState(false);
  const shared = interested ? 7 : 6;
  return (
    <section className="card cab-card">
      <div className="card-heading-row"><div><div className="eyebrow">AFTER LANDING</div><h3>Find your airport ride</h3></div><div className="round-icon blue"><Bus size={16} /></div></div>
      <div className="cab-cluster-card"><div className="cab-cluster-map"><div className="map-ring ring-one" /><div className="map-ring ring-two" /><div className="map-pin"><MapPin size={17} /></div><span className="map-node node-a" /><span className="map-node node-b" /><span className="map-node node-c" /></div><div className="cab-cluster-info"><div className="cab-location"><MapPin size={13} /><span>{destination} · ARRIVAL</span></div><strong>Plan onward transport</strong><span>{shared} travelers interested · {joined} in your pool</span></div></div>
      <div className="cab-interest-row"><div className="ride-avatars"><i>AS</i><i>PK</i><i>JM</i><i>+{shared - 3}</i></div><button className={`secondary-button${interested ? " selected-action" : ""}`} onClick={() => setInterested((value) => !value)}>{interested ? <Check size={13} /> : <Plus size={13} />}{interested ? "Interested" : "Add my interest"}</button></div>
      <div className="cab-disclaimer"><InfoMark /> Interest matching only. FarePool hasn’t arranged or booked a cab.</div>
    </section>
  );
}

function PoolSnapshot({ joined, pool }: { joined: number; pool: CreatedPool | null }) {
  const target = pool?.goal ?? 20;
  const progress = Math.min((joined / target) * 100, 100);
  const dateLabel = pool?.date ? new Date(`${pool.date}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "18 Dec 2026";
  return (
    <section className="pass-card command-snapshot">
      <div className="pass-card-top"><div className="pass-label"><Plane size={15} /> TRIP OVERVIEW</div></div>
      <div className="pass-route"><div><span>FROM</span><strong>{pool?.origin ?? "BOM"}</strong><small>Origin airport</small></div><div className="flight-path"><span className="path-line" /><Plane size={17} /><span className="path-line" /><small>Group route</small></div><div className="pass-destination"><span>TO</span><strong>{pool?.destination ?? "DEL"}</strong><small>Destination</small></div></div>
      <div className="pass-date"><div><span>TRAVEL DATE</span><strong>{dateLabel}</strong></div><div><span>TIME WINDOW</span><strong>{pool ? `${pool.timeFrom}–${pool.timeTo}` : "06:00–11:00 AM"}</strong></div></div>
      <div className="snapshot-progress"><div><span>Pool activity</span><strong>{joined} / {target}</strong></div><div className="upcoming-progress"><span style={{ width: `${progress}%` }} /></div><small>Coordination target · not an airline threshold</small></div>
      <div className="pass-divider"><i /><span /><i /></div>
      <div className="pass-status"><div className="pass-status-icon"><Clock3 size={16} /></div><div><strong>Group quote not confirmed</strong><span>No ticket or PNR has been issued</span></div></div>
      <div className="pass-terms"><ShieldCheck size={14} /><span>Flight, fare, and perk details need provider confirmation.</span></div>
    </section>
  );
}

function TravelersCard({ joined }: { joined: number }) {
  return (
    <section className="card traveler-feed-card">
      <div className="card-heading-row"><div><div className="eyebrow">TRAVELER ACTIVITY</div><h3>Meet your pool</h3></div><span className="traveler-count"><Users size={13} />{joined}</span></div>
      <div className="roster-list">{roster.map((person) => <div className="roster-person" key={person.initials}><div className={`roster-avatar ${person.color}`}>{person.initials}</div><div className="roster-info"><strong>{person.name}</strong><span>{person.detail}</span></div><BadgeCheck size={13} className="traveler-status-icon" /></div>)}</div>
      <div className="roster-disclaimer">Preview traveler profiles · identity checks aren’t connected.</div>
      <button className="text-button roster-link">See all pool activity <ArrowRight size={13} /></button>
    </section>
  );
}

export function PoolCommandRoom() {
  const [joined, setJoined] = useState(14);
  const [announcement, setAnnouncement] = useState("");
  const [activePool, setActivePool] = useState<CreatedPool | null>(null);
  const [inviteMessage, setInviteMessage] = useState("");
  const [invitePending, setInvitePending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const poolId = params.get("poolId");
    if (!poolId) {
      const latest = readCreatedPools()[0] ?? null;
      if (latest) {
        setActivePool(latest);
        setJoined(latest.joined);
      }
      return;
    }
    let pool = readCreatedPools().find((entry) => entry.id === poolId) ?? null;
    if (!pool) {
      const origin = params.get("origin");
      const destination = params.get("destination");
      const date = params.get("date");
      const timeFrom = params.get("timeFrom");
      const timeTo = params.get("timeTo");
      if (origin && destination && date && timeFrom && timeTo) {
        pool = {
          id: poolId, origin, destination, date, timeFrom, timeTo,
          joined: Number(params.get("joined")) || 1, goal: Number(params.get("goal")) || 10,
          baggageKg: Number(params.get("baggageKg")) || 15, captain: "Pool captain",
          createdAt: new Date().toISOString(),
        };
        setInvitePending(params.get("invite") === "1");
      }
    }
    if (pool) {
      setActivePool(pool);
      setJoined(pool.joined);
    }
  }, []);

  function simulateFlyers() {
    const target = activePool?.goal ?? 20;
    const next = Math.min(joined + 3, target);
    setJoined(next);
    if (activePool) {
      const updated = { ...activePool, joined: next };
      saveCreatedPool(updated);
      setActivePool(updated);
    }
    setAnnouncement(`Preview updated: ${next} of ${target} travelers. This change is saved in this browser only.`);
  }

  async function copyInvite() {
    if (!activePool) return;
    const inviteUrl = new URL("/dashboard", window.location.origin);
    for (const [key, value] of Object.entries({ poolId: activePool.id, origin: activePool.origin, destination: activePool.destination, date: activePool.date, timeFrom: activePool.timeFrom, timeTo: activePool.timeTo, joined: String(activePool.joined), goal: String(activePool.goal), baggageKg: String(activePool.baggageKg), invite: "1" })) inviteUrl.searchParams.set(key, value);
    try {
      await navigator.clipboard.writeText(inviteUrl.toString());
      setInviteMessage("Invite link copied. Pool updates are saved per browser.");
    } catch {
      setInviteMessage(inviteUrl.toString());
    }
  }

  function joinFromInvite() {
    if (!activePool) return;
    const updated = { ...activePool, joined: Math.min(activePool.joined + 1, activePool.goal) };
    saveCreatedPool(updated);
    setActivePool(updated);
    setJoined(updated.joined);
    setInvitePending(false);
    setInviteMessage("You joined this pool in this browser. Other travelers’ counts do not sync yet.");
  }

  return (
    <div className="command-room-page">
      <div className="command-room-header"><div><div className="eyebrow">YOUR TRAVEL, TOGETHER</div><h1>My pool <span>command room</span></h1><p>Coordinate your plans and track which facilities may apply to your group.</p></div><div className="command-header-actions"><span className="route-chip"><Plane size={13} /> {activePool?.origin ?? "BOM"} <ArrowRight size={12} /> {activePool?.destination ?? "DEL"}</span><span className="date-chip">{activePool ? new Date(`${activePool.date}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "18 DEC 2026"}</span>{activePool && (invitePending ? <button className="secondary-button invite-pool-button" onClick={joinFromInvite}><Users size={13} /> Join this pool</button> : <button className="secondary-button invite-pool-button" onClick={copyInvite}><Copy size={13} /> Copy invite link</button>)}</div></div>
      {inviteMessage && <div className="pool-invite-feedback" role="status">{inviteMessage}</div>}
      {activePool && <div className="pool-local-note command-pool-local-note">This pool is saved in this browser. Invite links carry its details, but participant counts do not sync across devices yet.</div>}
      <div className="command-progress-wrap"><ProgressCard joined={joined} target={activePool?.goal ?? 20} onSimulate={simulateFlyers} /><span className="command-live-announcement" aria-live="polite">{announcement}</span></div>
      <div className="command-room-grid">
        <div className="command-main-column">
          <FlightPoll route={`${activePool?.origin ?? "BOM"} → ${activePool?.destination ?? "DEL"}`} timeRange={activePool ? `${activePool.timeFrom}–${activePool.timeTo}` : "06:00–11:00 AM"} travelers={joined} custom={Boolean(activePool)} />
          <div className="command-two-up"><BaggagePlanner key={`${activePool?.id ?? "default"}-${activePool?.baggageKg ?? 196}`} travelers={joined} initialBaggage={activePool?.baggageKg ?? 196} /><CabMatching joined={joined} destination={activePool?.destination ?? "DEL"} /></div>
          <PerksOffers joined={joined} />
        </div>
        <aside className="command-side-column">
          <PoolSnapshot joined={joined} pool={activePool} />
          <TravelersCard joined={joined} />
          <div className="command-help-card"><div className="command-help-icon"><WalletCards size={16} /></div><div><strong>What happens next?</strong><span>When your pool is ready, prepare a group quote request for airline confirmation.</span></div><ArrowRight size={14} /></div>
        </aside>
      </div>
    </div>
  );
}
