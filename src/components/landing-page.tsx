import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Luggage,
  MapPin,
  Plane,
  ShieldCheck,
  Users,
  WalletCards,
} from "lucide-react";

function PublicBrand() {
  return (
    <Link className="public-brand" href="/" aria-label="FarePool home">
      <span className="brand-mark"><Plane size={16} strokeWidth={2.4} /></span>
      <span className="public-brand-copy"><strong>farepool<span>.</span></strong><small>GROUP TRAVEL</small></span>
    </Link>
  );
}

function PoolPreviewCard() {
  return (
    <aside className="landing-pool-preview" aria-label="Illustrative group plan">
      <div className="landing-preview-orbit orbit-one" /><div className="landing-preview-orbit orbit-two" />
      <div className="landing-preview-top"><span><span className="preview-pulse" /> GROUP PLAN SNAPSHOT</span><span className="preview-caption">ILLUSTRATIVE</span></div>
      <div className="landing-route-codes"><div><span>FROM</span><strong>PAT</strong><small>Patna</small></div><div className="landing-route-line"><i /><Plane size={18} /><i /></div><div><span>TO</span><strong>DEL</strong><small>New Delhi</small></div></div>
      <div className="landing-preview-info"><div><div className="landing-preview-icon"><Users size={16} /></div><div><strong>Group interest</strong><span>Travelers with a similar plan</span></div></div><strong>Building</strong></div>
      <div className="landing-progress-head"><span>Coordination progress</span><strong>8 <small>/ 12 target</small></strong></div>
      <div className="landing-progress-track"><span /></div>
      <div className="landing-progress-foot"><span>4 more to planning target</span><span>Not an airline threshold</span></div>
      <div className="landing-preview-divider" />
      <div className="landing-preview-details"><span><CalendarDays size={13} /> Dec 16 · Morning</span><span><CircleDollarSign size={13} /> Group quote pending</span></div>
      <div className="landing-preview-note"><ShieldCheck size={14} /><span>Final fare and terms depend on airline confirmation.</span></div>
      <div className="landing-floating-chip"><span><Luggage size={13} /></span><div><strong>Plan together</strong><small>Preferences in one place</small></div><ArrowDownRight size={14} /></div>
    </aside>
  );
}

const steps = [
  { number: "01", title: "Set your route", text: "Choose where and when you want to travel." },
  { number: "02", title: "Find your group", text: "See pool interest and coordinate preferences." },
  { number: "03", title: "Review the quote", text: "Check airline terms before making a booking decision." },
];

export function LandingPage() {
  return (
    <main className="public-site">
      <header className="public-header">
        <PublicBrand />
        <nav className="public-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#benefits">Group planning</a>
          <Link href="/explore">Explore pools</Link>
        </nav>
        <div className="public-auth-actions"><Link className="public-login-button" href="/auth?mode=login">Log in</Link><Link className="public-signup-button" href="/auth?mode=signup">Sign up <ArrowRight size={15} /></Link></div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="landing-kicker"><span className="kicker-mark"><Users size={13} /></span> A BETTER WAY TO PLAN GROUP TRAVEL</div>
          <h1>Travel solo.<br /><span>Plan as a group.</span></h1>
          <p className="landing-subtitle">Find travelers heading your way, coordinate the details, and request a group quote—with airline terms clear before you commit.</p>
          <div className="landing-hero-actions"><Link className="landing-primary-button" href="/explore">Explore available pools <ArrowRight size={16} /></Link><a className="landing-secondary-link" href="#how-it-works">See how it works <ChevronRight size={15} /></a></div>
          <div className="landing-promise-row"><span><Check size={13} /> Coordinate around your itinerary</span><span><Check size={13} /> Review terms before booking</span></div>
        </div>
        <PoolPreviewCard />
        <div className="landing-plane-path" aria-hidden="true"><span /><Plane size={13} /><span /></div>
      </section>

      <section className="landing-search-section" aria-labelledby="landing-search-title">
        <div className="landing-search-heading"><div><div className="eyebrow">START WITH YOUR JOURNEY</div><h2 id="landing-search-title">Where are you headed?</h2></div><span className="landing-search-note"><MapPin size={13} /> India routes</span></div>
        <form className="landing-search-form" action="/explore" method="get">
          <label className="landing-search-field"><span>FROM</span><div><MapPin size={15} /><select name="origin" defaultValue="PAT" aria-label="Origin airport"><option value="PAT">PAT · Patna</option><option value="BOM">BOM · Mumbai</option><option value="PNQ">PNQ · Pune</option><option value="BLR">BLR · Bengaluru</option><option value="DEL">DEL · New Delhi</option></select></div></label>
          <div className="landing-search-arrow"><ArrowRight size={15} /></div>
          <label className="landing-search-field"><span>TO</span><div><MapPin size={15} /><select name="destination" defaultValue="DEL" aria-label="Destination airport"><option value="DEL">DEL · New Delhi</option><option value="BOM">BOM · Mumbai</option><option value="PNQ">PNQ · Pune</option><option value="PAT">PAT · Patna</option><option value="BLR">BLR · Bengaluru</option></select></div></label>
          <label className="landing-search-field"><span>DEPARTURE</span><div><CalendarDays size={15} /><input name="date" type="date" defaultValue="2026-12-16" aria-label="Departure date" /></div></label>
          <label className="landing-search-field"><span>TIME WINDOW</span><div><Clock3 size={15} /><select name="timeWindow" defaultValue="Morning" aria-label="Preferred time window"><option>Any time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div></label>
          <button type="submit" className="landing-search-submit">Find pools <ArrowRight size={15} /></button>
        </form>
        <p className="landing-search-disclosure">Search results show planning estimates. Airline schedules, prices, and group terms require confirmation.</p>
      </section>

      <section className="landing-benefits-section" id="benefits">
        <div className="landing-section-heading"><div><div className="eyebrow">THE GROUP ADVANTAGE</div><h2>More in sync, from takeoff to landing.</h2></div><p>One shared plan helps everyone make better-informed travel decisions.</p></div>
        <div className="landing-benefits-grid">
          <article className="landing-benefit-card"><span className="landing-benefit-icon blue"><Users size={17} /></span><span className="eyebrow">01 · FIND YOUR GROUP</span><h3>Build interest around a route</h3><p>Discover other travelers with a similar itinerary and see how group interest is growing.</p><Link href="/explore">Explore routes <ArrowRight size={14} /></Link></article>
          <article className="landing-benefit-card"><span className="landing-benefit-icon green"><Luggage size={17} /></span><span className="eyebrow">02 · PLAN TOGETHER</span><h3>Keep trip details in one place</h3><p>Coordinate timing, preferences, baggage plans, and airport ride interest with your group.</p><Link href="/dashboard">View the pool room <ArrowRight size={14} /></Link></article>
          <article className="landing-benefit-card"><span className="landing-benefit-icon gold"><WalletCards size={17} /></span><span className="eyebrow">03 · REVIEW THE TERMS</span><h3>Know what is actually included</h3><p>Request a group quote and review the airline’s fare, rules, and availability before deciding.</p><Link href="/group-desk">See group desk <ArrowRight size={14} /></Link></article>
        </div>
      </section>

      <section className="landing-how-section" id="how-it-works">
        <div className="landing-how-intro"><div className="eyebrow">SIMPLE BY DESIGN</div><h2>Three steps.<br /><span>One shared plan.</span></h2><p>FarePool organizes the group journey. Airlines remain the source for fares, seat availability, and booking terms.</p><Link href="/auth?mode=signup" className="landing-text-link">Create your account <ArrowRight size={15} /></Link></div>
        <div className="landing-steps-list">{steps.map((step) => <article className="landing-step" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><BadgeCheck size={16} /></article>)}</div>
      </section>

      <footer className="public-footer"><PublicBrand /><p>FarePool helps groups coordinate travel plans. Airline offers and bookings are subject to provider confirmation.</p><span>© 2026 FarePool</span></footer>
    </main>
  );
}
