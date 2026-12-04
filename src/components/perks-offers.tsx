import {
  Armchair,
  BellRing,
  Bus,
  Coffee,
  Crown,
  Luggage,
  ShieldCheck,
  TicketCheck,
  Users,
} from "lucide-react";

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

export function PerksOffers({ joined = 14 }: { joined?: number }) {
  return (
    <section className="card all-perks-card">
      <div className="perks-section-heading"><div><div className="eyebrow">ALL EIGHT FACILITIES</div><h3>What this pool is working toward</h3><p>Milestones track interest. Airline and partner terms determine actual benefits.</p></div><span className="count-chip">08</span></div>
      <div className="all-perks-grid">{perkDefinitions.map(({ title, category, detail, status, tone, icon: Icon }, index) => {
        const eligible = index === 0 ? joined >= 10 : index === 4 ? joined >= 15 : index === 7;
        const statusText = index === 0 && joined >= 10 ? "Quote request ready" : index === 4 && joined >= 15 ? "Preference poll open" : status;
        return <article className="all-perk-row" key={title}><div className={`perk-icon ${tone}`}><Icon size={16} /></div><div className="all-perk-content"><div className="all-perk-topline"><span className="all-perk-category">{category}</span><span className={`eligibility-tag ${tone}${eligible ? " reached" : ""}`}><i />{statusText}</span></div><strong>{title}</strong><p>{detail}</p></div></article>;
      })}</div>
      <div className="perks-footnote"><ShieldCheck size={14} /><span>Perks become confirmed only after the airline or partner verifies the benefit.</span></div>
    </section>
  );
}
