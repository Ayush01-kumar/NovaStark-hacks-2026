import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Armchair,
  ArrowUpDown,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Bus,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Compass,
  CreditCard,
  Crown,
  Gift,
  Headphones,
  Luggage,
  MapPin,
  Plane,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";

const poolPerks = [
  { name: "Group fare quote", status: "Quote requested", icon: Ticket, tone: "blue" },
  { name: "Baggage planner", status: "Planning together", icon: Luggage, tone: "green" },
  { name: "Seat preferences", status: "Request after quote", icon: Armchair, tone: "slate" },
  { name: "Lounge access", status: "Partner offer", icon: Crown, tone: "gold" },
];

const flightPools = [
  { route: "BOM → DEL", date: "Fri, 18 Dec", time: "Morning · 06:00–11:00", people: "14 / 20", price: "₹7,850", tag: "2 seats from next milestone", tone: "green" },
  { route: "PNQ → DEL", date: "Sat, 19 Dec", time: "Afternoon · 11:00–17:00", people: "8 / 10", price: "₹6,980", tag: "Group quote pending", tone: "blue" },
];

const seatRows = [
  ["taken", "taken", "taken", "open", "open", "taken"],
  ["open", "open", "taken", "taken", "open", "open"],
  ["open", "selected", "open", "open", "taken", "open"],
  ["taken", "taken", "open", "open", "open", "open"],
];

function BrandMark() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><Plane size={17} strokeWidth={2.4} /></div>
      <span>farepool<span className="brand-period">.</span></span>
    </div>
  );
}

function Sidebar() {
  const items = [
    { label: "Explore flights", icon: Compass },
    { label: "My pools", icon: Users, active: true, count: "2" },
    { label: "Split & pay", icon: ArrowUpDown },
    { label: "Perks & offers", icon: Gift },
  ];

  return (
    <aside className="sidebar">
      <BrandMark />
      <div className="workspace-switcher">
        <div className="workspace-avatar">A</div>
        <div className="workspace-copy"><strong>Ayush’s trips</strong><span>Personal workspace</span></div>
        <ChevronDown size={15} className="muted-icon" />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {items.map(({ label, icon: Icon, active, count }) => (
          <a className={`nav-item${active ? " active" : ""}`} href="#" key={label} aria-current={active ? "page" : undefined}>
            <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{count && <span className="nav-count">{count}</span>}
          </a>
        ))}
      </nav>
      <div className="side-divider" />
      <div className="nav-label">YOUR UPCOMING TRIP</div>
      <div className="upcoming-card">
        <div className="upcoming-route"><span>BOM</span><span className="route-dash" /><Plane size={13} /><span className="route-dash" /><span>DEL</span></div>
        <p>Winter break · 18 Dec</p>
        <div className="upcoming-progress"><span style={{ width: "70%" }} /></div>
        <div className="upcoming-foot"><span>Pool is growing</span><strong>14 joined</strong></div>
      </div>
      <div className="sidebar-spacer" />
      <div className="help-card"><div className="help-icon"><CircleHelp size={16} /></div><div><strong>Need a hand?</strong><span>Visit our help center</span></div><ArrowUpRight size={14} className="muted-icon" /></div>
      <div className="profile-row"><div className="profile-avatar">AR</div><div className="profile-copy"><strong>Ayush Rajput</strong><span>Traveler</span></div><button className="icon-button small" aria-label="Profile options"><ChevronDown size={15} /></button></div>
    </aside>
  );
}

function Topbar() {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>My pools</span><span className="breadcrumb-slash">/</span><strong>Winter break to Delhi</strong></div>
      <div className="topbar-actions"><div className="demo-pill"><span /> DEMO DATA</div><button className="icon-button" aria-label="Notifications"><Bell size={17} /><i /></button><div className="top-avatar">AR</div></div>
    </header>
  );
}

function SectionHeading({ eyebrow, title, detail, right }: { eyebrow?: string; title: string; detail?: string; right?: React.ReactNode }) {
  return <div className="section-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{detail && <p>{detail}</p>}</div>{right}</div>;
}

function MilestoneCard() {
  return (
    <section className="card milestone-card">
      <div className="card-topline"><div className="eyebrow"><span className="live-dot" /> POOL MOMENTUM</div><button className="text-button">View pool <ArrowRight size={14} /></button></div>
      <div className="milestone-title-row"><div><h3>Every traveler moves you forward.</h3><p>Your pool is growing. Here’s what it may qualify for.</p></div><div className="joined-stat"><strong>14<span>/20</span></strong><small>people joined</small></div></div>
      <div className="milestone-track-wrap">
        <div className="milestone-track"><span className="track-progress" style={{ width: "70%" }} /></div>
        <div className="milestone-nodes">
          {[{ n: "4", label: "Mini pool", done: true }, { n: "10", label: "Group quote", done: true }, { n: "15", label: "Comfort perks", active: true }, { n: "20", label: "More offers" }].map((node) => <div className={`milestone-node${node.done ? " done" : ""}${node.active ? " current" : ""}`} key={node.n}><div className="node-dot">{node.done ? <Check size={12} /> : node.active ? <span /> : null}</div><strong>{node.n} <small>travelers</small></strong><span>{node.label}</span></div>)}
        </div>
      </div>
      <div className="milestone-note"><Sparkles size={15} /><span><strong>Next up:</strong> 1 more traveler may unlock access to the next pool milestone. Airline benefits still need confirmation.</span><ArrowRight size={14} /></div>
    </section>
  );
}

function PerksCard() {
  return (
    <section className="card perks-card">
      <div className="card-heading-row"><div><div className="eyebrow">YOUR POOL BENEFITS</div><h3>Perks with potential</h3></div><span className="count-chip">8 total</span></div>
      <div className="perks-list">{poolPerks.map(({ name, status, icon: Icon, tone }) => <div className="perk-row" key={name}><div className={`perk-icon ${tone}`}><Icon size={16} /></div><div className="perk-copy"><strong>{name}</strong><span>{status}</span></div><span className={`status-dot ${tone}`} /> </div>)}</div>
      <button className="subtle-link">See all pool facilities <ArrowRight size={14} /></button>
    </section>
  );
}

function CabinCard() {
  return (
    <section className="card cabin-card">
      <div className="card-heading-row"><div><div className="eyebrow">SEAT PREFERENCES</div><h3>Travel together, sit together</h3></div><button className="icon-button" aria-label="Seat preference options"><ArrowUpRight size={16} /></button></div>
      <div className="seat-map-shell"><div className="seat-labels"><span>A</span><span>B</span><span>C</span><span className="aisle-label">CABIN</span><span>D</span><span>E</span><span>F</span></div><div className="seat-map">{seatRows.map((row, rowIndex) => <div className="seat-row" key={rowIndex}><span className="row-number">{12 + rowIndex}</span>{row.map((state, colIndex) => <span className={`seat ${state}`} key={`${rowIndex}-${colIndex}`} />)}</div>)}</div></div>
      <div className="seat-legend"><span><i className="legend-seat selected" />Your preference</span><span><i className="legend-seat open" />Open preference</span><span><i className="legend-seat taken" />Pool member</span></div>
      <div className="inline-notice"><ShieldCheck size={15} /><span>Preferences only. Final seats depend on airline confirmation.</span></div>
    </section>
  );
}

function BaggageCard() {
  return (
    <section className="card baggage-card">
      <div className="card-heading-row"><div><div className="eyebrow">GROUP PLANNING</div><h3>Baggage, made clearer</h3></div><div className="round-icon green"><BriefcaseBusiness size={17} /></div></div>
      <div className="baggage-summary"><div><strong>14</strong><span>travelers planning</span></div><div className="summary-value"><strong>196 <small>kg</small></strong><span>declared so far</span></div></div>
      <div className="weight-bar"><span style={{ width: "62%" }} /></div>
      <div className="weight-caption"><span>Declared group weight</span><span>Planning view</span></div>
      <div className="baggage-bottom"><div className="baggage-avatar-stack"><i>NK</i><i>RM</i><i>+4</i></div><span>Travelers can compare baggage plans</span><button className="icon-button small" aria-label="Open baggage planner"><ArrowRight size={15} /></button></div>
    </section>
  );
}

function RideCard() {
  return (
    <section className="card ride-card">
      <div className="card-heading-row"><div><div className="eyebrow">AFTER LANDING</div><h3>Share the ride</h3></div><div className="round-icon blue"><Bus size={17} /></div></div>
      <div className="ride-route"><div className="ride-route-icon"><MapPin size={16} /></div><div><strong>Delhi University · North Campus</strong><span>14 travelers headed nearby</span></div><ArrowUpRight size={15} className="muted-icon" /></div>
      <div className="ride-footer"><div className="ride-avatars"><i>AS</i><i>PK</i><i>JM</i><i>+11</i></div><button className="secondary-button">Explore rides <ArrowRight size={14} /></button></div>
    </section>
  );
}

function PassCard() {
  return (
    <section className="pass-card">
      <div className="pass-card-top"><div className="pass-label"><Ticket size={15} /> POOL SUMMARY</div><span className="pass-demo">DEMO</span></div>
      <div className="pass-route"><div><span>FROM</span><strong>BOM</strong><small>Mumbai</small></div><div className="flight-path"><span className="path-line" /><Plane size={17} /><span className="path-line" /><small>2h 10m*</small></div><div className="pass-destination"><span>TO</span><strong>DEL</strong><small>New Delhi</small></div></div>
      <div className="pass-date"><div><span>TRAVEL DATE</span><strong>18 Dec 2026</strong></div><div><span>TIME WINDOW</span><strong>Morning</strong></div></div>
      <div className="pass-divider"><i /><span /><i /></div>
      <div className="pass-status"><div className="pass-status-icon"><Clock3 size={16} /></div><div><strong>Group quote pending</strong><span>No ticket has been issued</span></div></div>
      <div className="pass-terms"><ShieldCheck size={14} /><span>Fare and airline benefits are confirmed only after a quote is accepted.</span></div>
      <button className="pass-action">View trip details <ArrowRight size={15} /></button>
    </section>
  );
}

function PoolCard({ pool }: { pool: (typeof flightPools)[number] }) {
  return (
    <article className="pool-list-card">
      <div className="pool-card-main"><div className={`pool-route-icon ${pool.tone}`}><Plane size={16} /></div><div className="pool-route-copy"><strong>{pool.route}</strong><span>{pool.date} <i /> {pool.time}</span></div><div className="pool-members"><Users size={15} /><strong>{pool.people}</strong><span>in pool</span></div></div>
      <div className="pool-card-foot"><span className={`pool-tag ${pool.tone}`}><i />{pool.tag}</span><div className="pool-price"><span>Current example fare</span><strong>{pool.price}</strong></div><button className="icon-button small" aria-label={`View ${pool.route} pool`}><ArrowRight size={15} /></button></div>
    </article>
  );
}

function ExploreCard() {
  return (
    <section className="card explore-card">
      <div className="card-heading-row"><div><div className="eyebrow">FIND YOUR PEOPLE</div><h3>Explore active pools</h3></div><button className="text-button">View all <ArrowRight size={14} /></button></div>
      <div className="pool-list">{flightPools.map((pool) => <PoolCard pool={pool} key={pool.route} />)}</div>
      <button className="create-pool-button"><Plus size={16} /> Start a new pool <span>Choose route and travel window</span><ArrowRight size={15} /></button>
    </section>
  );
}

function Header() {
  return (
    <div className="page-title-row"><div><div className="eyebrow">YOUR TRAVEL, TOGETHER</div><h1>Good afternoon, Ayush <span>✦</span></h1><p>Make the journey better by finding travelers headed your way.</p></div><button className="primary-button"><Search size={16} /> Find a flight <ArrowRight size={15} /></button></div>
  );
}

export default function Home() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-column">
        <Topbar />
        <div className="dashboard-content">
          <Header />
          <div className="dashboard-grid">
            <div className="main-stack"><MilestoneCard /><div className="two-up"><CabinCard /><BaggageCard /></div><div className="two-up lower-up"><ExploreCard /><RideCard /></div></div>
            <aside className="right-stack"><PassCard /><PerksCard /><section className="help-nudge"><div className="nudge-icon"><Headphones size={16} /></div><div><strong>Travel with confidence</strong><span>We’ll make each step easy to follow.</span></div><ArrowUpRight size={14} /></section></aside>
          </div>
          <footer className="dashboard-footer"><span>FarePool is a travel coordination demo.</span><span><ShieldCheck size={13} /> Sample fares and pool details</span><span>© 2026 FarePool</span></footer>
        </div>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation"><a href="#" className="mobile-active"><Compass size={18} /><span>Explore</span></a><a href="#"><Users size={18} /><span>My pools</span></a><a href="#"><Wallet size={18} /><span>Wallet</span></a><a href="#"><CreditCard size={18} /><span>Perks</span></a></nav>
    </div>
  );
}
