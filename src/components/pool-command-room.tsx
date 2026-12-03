"use client";

import { useState } from "react";
import {
  ArrowRight,
  Armchair,
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  Bus,
  Check,
  ChevronRight,
  Clock3,
  Coffee,
  Crown,
  Luggage,
  MapPin,
  Plane,
  Plus,
  ShieldCheck,
  Sparkles,
  TicketCheck,
  Users,
  Vote,
  WalletCards,
} from "lucide-react";

const milestones = [
  { count: 4, label: "Pool started", helper: "Coordination opens" },
  { count: 10, label: "Quote request", helper: "Check airline terms" },
  { count: 15, label: "Review offers", helper: "If available" },
  { count: 20, label: "Pool goal", helper: "Demo target" },
];

const initialFlights = [
  { id: "early", airline: "Airline option A", time: "08:30", route: "BOM → DEL", duration: "Morning window", votes: 7 },
  { id: "mid", airline: "Airline option B", time: "09:45", route: "BOM → DEL", duration: "Morning window", votes: 4 },
  { id: "late", airline: "Airline option C", time: "10:50", route: "BOM → DEL", duration: "Morning window", votes: 3 },
];

const roster = [
  { initials: "NK", name: "Nisha K.", detail: "Pune · joined today", color: "lavender" },
  { initials: "RM", name: "Rohan M.", detail: "Mumbai · joined yesterday", color: "blue" },
  { initials: "AS", name: "Aarav S.", detail: "Bengaluru · joined yesterday", color: "green" },
];

const perkDefinitions = [
  { title: "Group fare quote", category: "AIRLINE QUOTE", detail: "Quote request can be prepared; fare awaits airline response.", status: "Pending quote", tone: "blue", icon: TicketCheck },
  { title: "Baggage allowance planning", category: "GROUP PLANNING", detail: "Compare declared bags; sharing depends on same-PNR airline rules.", status: "Planning open", tone: "green", icon: Luggage },
  { title: "Lounge access", category: "PARTNER OFFER", detail: "No lounge offer is confirmed for this pool yet.", status: "Offer unconfirmed", tone: "gold", icon: Crown },
  { title: "Name or seat transfer", category: "AIRLINE TERMS", detail: "Changes depend on the airline and the group contract.", status: "Terms needed", tone: "slate", icon: Users },
  { title: "Seat preferences", category: "PREFERENCE ONLY", detail: "Collect preferences now; seats are not reserved.", status: "Collecting", tone: "blue", icon: Armchair },
  { title: "Meal combinations", category: "AIRLINE / PARTNER", detail: "Meal bundles depend on the selected airline and offer.", status: "Offer unconfirmed", tone: "gold", icon: Coffee },
  { title: "Priority group check-in", category: "AIRLINE TERMS", detail: "Only shown as included after the airline confirms it.", status: "Terms needed", tone: "slate", icon: BellRing },
  { title: "Airport cab matching", category: "FAREPOOL SERVICE", detail: "Coordinate with travelers heading to the same area.", status: "Available to plan", tone: "green", icon: Bus },
];

function ProgressCard({ joined, onSimulate }: { joined: number; onSimulate: () => void }) {
  const percent = Math.min((joined / 20) * 100, 100);
  const nextMilestone = milestones.find((milestone) => milestone.count > joined);

  return (
    <section className="card command-progress-card">
      <div className="command-card-heading">
        <div><div className="eyebrow"><span className="live-dot" /> POOL MOMENTUM</div><h2>Every traveler moves the plan forward.</h2><p>Milestones help coordinate the group. Airline perks still depend on confirmed terms.</p></div>
        <button className="simulate-button" onClick={onSimulate} disabled={joined >= 20}><Sparkles size={15} />{joined >= 20 ? "Demo pool goal reached" : "Simulate +3 flyers"}</button>
      </div>
      <div className="command-progress-stats"><div><strong>{joined}<span>/20</span></strong><small>travelers in this demo pool</small></div><span className="demo-pool-label">SIMULATED COUNT</span></div>
      <div className="milestone-track-wrap command-track-wrap"><div className="milestone-track"><span className="track-progress" style={{ width: `${percent}%` }} /></div><div className="milestone-nodes command-milestones">{milestones.map((milestone) => { const done = joined >= milestone.count; const current = !done && nextMilestone?.count === milestone.count; return <div className={`milestone-node${done ? " done" : ""}${current ? " current" : ""}`} key={milestone.count}><div className="node-dot">{done ? <Check size={12} /> : current ? <span /> : null}</div><strong>{milestone.count} <small>travelers</small></strong><span>{milestone.label}</span></div>; })}</div></div>
      <div className="command-progress-foot"><span><InfoMark /> This pool’s 20-person goal is for the demo, not an airline fare threshold.</span><span>{nextMilestone ? `${nextMilestone.count - joined} to next milestone` : "Goal reached"}</span></div>
    </section>
  );
}

function InfoMark() {
  return <span className="info-mark">i</span>;
}

function FlightPoll() {
  const [flights, setFlights] = useState(initialFlights);
  const [myVote, setMyVote] = useState<string | null>(null);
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
      <div className="demo-data-callout"><InfoMark /> Demo flight options only. Schedules and seats are not live.</div>
      <div className="flight-options">{flights.map((flight) => { const selected = myVote === flight.id; const share = totalVotes ? Math.round((flight.votes / totalVotes) * 100) : 0; return <button className={`flight-option${selected ? " voted" : ""}`} onClick={() => voteFor(flight.id)} key={flight.id} aria-pressed={selected}><span className="flight-option-radio">{selected && <Check size={11} />}</span><span className="flight-option-main"><strong>{flight.time}</strong><span>{flight.airline} · {flight.duration}</span><i><b style={{ width: `${share}%` }} /></i></span><span className="flight-vote-count"><strong>{flight.votes}</strong><small>{share}%</small></span></button>; })}</div>
      <div className="poll-footer"><span>{totalVotes} demo votes</span><span>{myVote ? "Your vote is saved on this page" : "Select an option to vote"}</span></div>
    </section>
  );
}

function BaggagePlanner() {
  const [yourBag, setYourBag] = useState("15");
  const [declared, setDeclared] = useState(196);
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
      <div className="baggage-planner-summary"><div><strong>{declared}<small> kg</small></strong><span>declared by this sample group</span></div><div className="baggage-planner-people"><Users size={14} /><strong>14</strong><span>travelers</span></div></div>
      <div className="weight-bar planner-weight-bar"><span style={{ width: `${Math.min((declared / 320) * 100, 100)}%` }} /></div>
      <div className="weight-caption"><span>Declared bag weight</span><span>Planning total · not allowance</span></div>
      <div className="your-bag-row"><label htmlFor="your-bag-weight">Your estimated checked bag</label><div className="weight-input-wrap"><input id="your-bag-weight" type="number" min="0" max="60" value={yourBag} onChange={(event) => { setYourBag(event.target.value); setAdded(false); }} /><span>kg</span></div><button className="small-action" onClick={addPlan}><Plus size={13} />{added ? "Added" : "Add plan"}</button></div>
      <button className="policy-expand" onClick={() => setShowPolicy((value) => !value)} aria-expanded={showPolicy}><ShieldCheck size={14} /><span>How allowance sharing works</span><ChevronRight size={14} className={showPolicy ? "rotate" : ""} /></button>
      {showPolicy && <p className="policy-detail">FarePool uses this as a planning list only. Allowance sharing is shown as available only when the airline permits it for passengers on the same booking.</p>}
    </section>
  );
}

function CabMatching({ joined }: { joined: number }) {
  const [interested, setInterested] = useState(false);
  const shared = interested ? 7 : 6;
  return (
    <section className="card cab-card">
      <div className="card-heading-row"><div><div className="eyebrow">AFTER LANDING</div><h3>Find your airport ride</h3></div><div className="round-icon blue"><Bus size={16} /></div></div>
      <div className="cab-cluster-card"><div className="cab-cluster-map"><div className="map-ring ring-one" /><div className="map-ring ring-two" /><div className="map-pin"><MapPin size={17} /></div><span className="map-node node-a" /><span className="map-node node-b" /><span className="map-node node-c" /></div><div className="cab-cluster-info"><div className="cab-location"><MapPin size={13} /><span>DELHI · NORTH CAMPUS</span></div><strong>Delhi University area</strong><span>{shared} travelers interested · {joined} in your pool</span></div></div>
      <div className="cab-interest-row"><div className="ride-avatars"><i>AS</i><i>PK</i><i>JM</i><i>+{shared - 3}</i></div><button className={`secondary-button${interested ? " selected-action" : ""}`} onClick={() => setInterested((value) => !value)}>{interested ? <Check size={13} /> : <Plus size={13} />}{interested ? "Interested" : "Add my interest"}</button></div>
      <div className="cab-disclaimer"><InfoMark /> Interest matching only. FarePool hasn’t arranged or booked a cab.</div>
    </section>
  );
}

function PerkStatus({ joined }: { joined: number }) {
  return (
    <section className="card all-perks-card" id="perks">
      <div className="perks-section-heading"><div><div className="eyebrow">ALL EIGHT FACILITIES</div><h3>What this pool is working toward</h3><p>Milestones track interest. Airline and partner terms determine actual benefits.</p></div><span className="count-chip">08</span></div>
      <div className="all-perks-grid">{perkDefinitions.map(({ title, category, detail, status, tone, icon: Icon }, index) => {
        const eligible = index === 0 ? joined >= 10 : index === 4 ? joined >= 15 : index === 7;
        const statusText = index === 0 && joined >= 10 ? "Quote request ready" : index === 4 && joined >= 15 ? "Preference poll open" : status;
        return <article className="all-perk-row" key={title}><div className={`perk-icon ${tone}`}><Icon size={16} /></div><div className="all-perk-content"><div className="all-perk-topline"><span className="all-perk-category">{category}</span><span className={`eligibility-tag ${tone}${eligible ? " reached" : ""}`}><i />{statusText}</span></div><strong>{title}</strong><p>{detail}</p></div></article>;
      })}</div>
      <div className="perks-footnote"><ShieldCheck size={14} /><span>Confirmed means the airline or partner has verified the benefit. No perks are confirmed in this demo.</span></div>
    </section>
  );
}

function PoolSnapshot({ joined }: { joined: number }) {
  const progress = Math.min((joined / 20) * 100, 100);
  return (
    <section className="pass-card command-snapshot">
      <div className="pass-card-top"><div className="pass-label"><Plane size={15} /> ACTIVE POOL</div><span className="pass-demo">DEMO</span></div>
      <div className="pass-route"><div><span>FROM</span><strong>BOM</strong><small>Mumbai</small></div><div className="flight-path"><span className="path-line" /><Plane size={17} /><span className="path-line" /><small>Sample route</small></div><div className="pass-destination"><span>TO</span><strong>DEL</strong><small>New Delhi</small></div></div>
      <div className="pass-date"><div><span>TRAVEL DATE</span><strong>18 Dec 2026</strong></div><div><span>TIME WINDOW</span><strong>Morning</strong></div></div>
      <div className="snapshot-progress"><div><span>Pool activity</span><strong>{joined} / 20</strong></div><div className="upcoming-progress"><span style={{ width: `${progress}%` }} /></div><small>Demo goal; not an airline threshold</small></div>
      <div className="pass-divider"><i /><span /><i /></div>
      <div className="pass-status"><div className="pass-status-icon"><Clock3 size={16} /></div><div><strong>Group quote not confirmed</strong><span>No ticket or PNR has been issued</span></div></div>
      <div className="pass-terms"><ShieldCheck size={14} /><span>Pool activity is a demo. Fare, flight, and perks need provider confirmation.</span></div>
    </section>
  );
}

function TravelersCard({ joined }: { joined: number }) {
  return (
    <section className="card traveler-feed-card">
      <div className="card-heading-row"><div><div className="eyebrow">TRAVELER ACTIVITY</div><h3>Meet your pool</h3></div><span className="traveler-count"><Users size={13} />{joined}</span></div>
      <div className="roster-list">{roster.map((person) => <div className="roster-person" key={person.initials}><div className={`roster-avatar ${person.color}`}>{person.initials}</div><div className="roster-info"><strong>{person.name}</strong><span>{person.detail}</span></div><span className="demo-verified"><BadgeCheck size={13} /> Demo</span></div>)}</div>
      <div className="roster-disclaimer">Example profiles only. Identity verification isn’t connected.</div>
      <button className="text-button roster-link">See all pool activity <ArrowRight size={13} /></button>
    </section>
  );
}

export function PoolCommandRoom() {
  const [joined, setJoined] = useState(14);
  const [announcement, setAnnouncement] = useState("");

  function simulateFlyers() {
    setJoined((current) => Math.min(current + 3, 20));
    setAnnouncement(`Demo pool updated: ${Math.min(joined + 3, 20)} of 20 travelers.`);
  }

  return (
    <div className="command-room-page">
      <div className="command-room-header"><div><div className="eyebrow">YOUR TRAVEL, TOGETHER</div><h1>My pool <span>command room</span></h1><p>Coordinate your plans and track which facilities may apply to your group.</p></div><div className="command-header-actions"><span className="route-chip"><Plane size={13} /> BOM <ArrowRight size={12} /> DEL</span><span className="date-chip">18 DEC 2026</span></div></div>
      <div className="command-demo-banner"><div className="command-demo-icon"><Sparkles size={15} /></div><span><strong>Interactive demo pool.</strong> Counts, votes, and trip details are sample data; airline services aren’t confirmed.</span><span className="demo-pool-label">SAMPLE</span></div>
      <div className="command-progress-wrap"><ProgressCard joined={joined} onSimulate={simulateFlyers} /><span className="command-live-announcement" aria-live="polite">{announcement}</span></div>
      <div className="command-room-grid">
        <div className="command-main-column">
          <FlightPoll />
          <div className="command-two-up"><BaggagePlanner /><CabMatching joined={joined} /></div>
          <PerkStatus joined={joined} />
        </div>
        <aside className="command-side-column">
          <PoolSnapshot joined={joined} />
          <TravelersCard joined={joined} />
          <div className="command-help-card"><div className="command-help-icon"><WalletCards size={16} /></div><div><strong>What happens next?</strong><span>When your pool is ready, prepare a group quote request for airline confirmation.</span></div><ArrowRight size={14} /></div>
        </aside>
      </div>
    </div>
  );
}
