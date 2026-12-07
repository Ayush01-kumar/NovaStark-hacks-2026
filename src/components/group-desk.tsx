"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  Plane,
  Plus,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { publishNotification } from "@/components/notification-center";

type Pool = { id: string; route: string; from: string; to: string; date: string; members: number; target: number; status: string; color: string; baseFare: number };
type PoolPerk = { label: string; unlockAt: number; active: boolean };
type QuoteRequest = {
  id: string;
  reference: string;
  pool_id: string;
  route: string;
  travel_date: string;
  traveler_count: number;
  estimated_base_fare: number;
  estimated_discount_percent: number;
  estimated_savings_per_seat: number;
  estimated_total_savings: number;
  estimated_perks: PoolPerk[];
  contact_email: string;
  notes: string;
  request_status: string;
  created_at: string;
};

const startingPools: Pool[] = [
  { id: "FP-2408", route: "Mumbai → New Delhi", from: "BOM", to: "DEL", date: "18 Dec 2026", members: 14, target: 20, status: "Growing", color: "blue", baseFare: 12100 },
  { id: "FP-2411", route: "Bengaluru → Goa", from: "BLR", to: "GOI", date: "22 Dec 2026", members: 8, target: 12, status: "Collecting interest", color: "green", baseFare: 9200 },
  { id: "FP-2396", route: "Delhi → Mumbai", from: "DEL", to: "BOM", date: "04 Jan 2027", members: 19, target: 20, status: "Quote can be prepared", color: "gold", baseFare: 11800 },
];

const perkDefinitions = [
  { label: "+5 kg Pooled Check-in Baggage", unlockAt: 10 },
  { label: "Zero Date-Change Fee (1x)", unlockAt: 10 },
  { label: "Adjacent Group Seat Block", unlockAt: 12 },
  { label: "Priority Check-in & Lounge Pass", unlockAt: 15 },
];

function estimateFor(pool: Pool) {
  const discountPercent = pool.members >= 15 ? 18 : pool.members >= 10 ? 12 : 0;
  const savingsPerSeat = Math.round((pool.baseFare * discountPercent / 100) / 50) * 50;
  return {
    discountPercent,
    savingsPerSeat,
    totalSavings: savingsPerSeat * pool.members,
    perks: perkDefinitions.map((perk) => ({ ...perk, active: pool.members >= perk.unlockAt })),
  };
}

function formatRupees(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function GroupDesk() {
  const [pools, setPools] = useState(startingPools);
  const [selectedId, setSelectedId] = useState("FP-2408");
  const [requestOpen, setRequestOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedRequest, setSavedRequest] = useState<QuoteRequest | null>(null);
  const [requests, setRequests] = useState<QuoteRequest[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const selectedPool = pools.find((pool) => pool.id === selectedId) ?? pools[0];
  const estimate = estimateFor(selectedPool);
  const joinedTotal = pools.reduce((sum, pool) => sum + pool.members, 0);
  const readyCount = pools.filter((pool) => pool.members >= pool.target - 1).length;
  const client = createClient();

  useEffect(() => {
    if (!client) { setLoadingRequests(false); return; }
    let active = true;
    async function loadRequests(id: string) {
      const { data, error } = await client!.from("group_quote_requests").select("*").eq("user_id", id).order("created_at", { ascending: false });
      if (!active) return;
      if (error) setSaveError("Quote history is not ready yet. Apply the Group Desk database setup in the project instructions.");
      else setRequests((data ?? []) as QuoteRequest[]);
      setLoadingRequests(false);
    }
    client.auth.getUser().then(({ data }) => {
      if (!active) return;
      const id = data.user?.id ?? null;
      setUserId(id);
      if (id) void loadRequests(id);
      else setLoadingRequests(false);
    });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      const id = session?.user.id ?? null;
      setUserId(id);
      if (id) setTimeout(() => { if (active) void loadRequests(id); }, 0);
      else { setRequests([]); setLoadingRequests(false); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  function openRequest() {
    setSubmitted(false);
    setSavedRequest(null);
    setSaveError("");
    setRequestOpen(true);
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) { setSaveError("Supabase is not configured, so this quote draft cannot be saved yet."); return; }
    if (!userId) { setSaveError("Sign in to save this quote request to your account. You can continue exploring as a guest."); return; }
    setSaving(true);
    setSaveError("");
    const reference = `FP-Q-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const { data, error } = await client.from("group_quote_requests").insert({
      user_id: userId,
      reference,
      pool_id: selectedPool.id,
      route: selectedPool.route,
      origin_code: selectedPool.from,
      destination_code: selectedPool.to,
      travel_date: selectedPool.date,
      traveler_count: selectedPool.members,
      estimated_base_fare: selectedPool.baseFare,
      estimated_discount_percent: estimate.discountPercent,
      estimated_savings_per_seat: estimate.savingsPerSeat,
      estimated_total_savings: estimate.totalSavings,
      estimated_perks: estimate.perks,
      contact_email: contact.trim(),
      notes: notes.trim(),
      request_status: "draft",
    }).select("*").single();
    setSaving(false);
    if (error) {
      setSaveError(error.code === "42P01" || error.code === "PGRST205"
        ? "The Group Desk table is not set up yet. Apply the SQL file in supabase/migrations, then try again."
        : error.message);
      return;
    }
    const saved = data as QuoteRequest;
    setSavedRequest(saved);
    setRequests((current) => [saved, ...current]);
    setSubmitted(true);
    setAnnouncement(`Quote request draft ${saved.reference} saved for ${saved.route}.`);
    publishNotification({ userId, title: "Group quote draft saved", message: `${saved.route} · ${saved.traveler_count} travelers · ${saved.reference}` });
  }

  function resetRequest() {
    setRequestOpen(false);
    setSubmitted(false);
    setSavedRequest(null);
    setContact("");
    setNotes("");
    setSaveError("");
  }

  return (
    <div className="group-desk-page">
      <div className="group-desk-header">
        <div><div className="eyebrow">OPERATIONS OVERVIEW</div><h1>Group <span>desk</span></h1><p>Track traveler interest and prepare quote requests for airline review.</p></div>
        <button className="primary-button" onClick={openRequest}><Plus size={15} /> Prepare group quote request</button>
      </div>

      <div className="group-desk-demo-banner"><div><ShieldCheck size={16} /><span><strong>Quote requests stay as drafts.</strong> They aren’t sent to an airline from this page.</span></div><span>DRAFTS ONLY</span></div>

      <div className="group-desk-metrics">
        <article className="card group-metric"><div className="group-metric-icon blue"><Users size={17} /></div><div><span>TRAVELERS ACROSS POOLS</span><strong>{joinedTotal}</strong><small>Across current groups</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon green"><Plane size={17} /></div><div><span>ACTIVE POOLS</span><strong>{pools.length}</strong><small>Routes being coordinated</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon gold"><FileText size={17} /></div><div><span>NEAR COORDINATION TARGET</span><strong>{readyCount}</strong><small>Airline terms may differ</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon violet"><Clock3 size={17} /></div><div><span>QUOTE REQUESTS</span><strong>{requests.length}</strong><small>Saved to your account</small></div></article>
      </div>

      <div className="group-desk-grid">
        <section className="card pool-overview-card">
          <div className="card-heading-row"><div><div className="eyebrow">POOL OVERVIEW</div><h3>Coordinating groups</h3></div><span className="group-sample-tag">{pools.length} ACTIVE</span></div>
          <div className="group-pool-list">{pools.map((pool) => {
            const selected = selectedId === pool.id;
            const percent = Math.min(Math.round((pool.members / pool.target) * 100), 100);
            return <button className={`group-pool-row${selected ? " selected" : ""}`} onClick={() => setSelectedId(pool.id)} key={pool.id} aria-pressed={selected}>
              <div className={`pool-route-mark ${pool.color}`}><Plane size={15} /></div>
              <div className="group-pool-main"><div className="group-pool-top"><strong>{pool.route}</strong><span className={`pool-status ${pool.color}`}><i />{pool.status}</span></div><div className="group-pool-meta"><span><CalendarDays size={12} />{pool.date}</span><span><Users size={12} />{pool.members} travelers</span><code>{pool.id}</code></div><div className="group-pool-progress"><span style={{ width: `${percent}%` }} /></div><div className="group-pool-progress-foot"><span>Coordination target: {pool.target}</span><span>{percent}%</span></div></div>
              <ArrowRight className="group-row-arrow" size={15} />
            </button>;
          })}</div>
          <div className="group-overview-foot"><ShieldCheck size={13} /><span>Targets organize interest only. Airlines set group size, fares, and conditions.</span></div>
        </section>

        <aside className="group-detail-stack">
          <section className="card selected-pool-card">
            <div className="card-heading-row"><div><div className="eyebrow">SELECTED POOL · {selectedPool.id}</div><h3>Route snapshot</h3></div><span className="pool-status blue"><i />{selectedPool.status}</span></div>
            <div className="group-detail-route"><div><span>ORIGIN</span><strong>{selectedPool.from}</strong></div><div className="group-detail-line"><span /><Plane size={16} /><span /></div><div><span>DESTINATION</span><strong>{selectedPool.to}</strong></div></div>
            <div className="group-detail-facts"><div><CalendarDays size={14} /><span>Travel date</span><strong>{selectedPool.date}</strong></div><div><Users size={14} /><span>Interested group</span><strong>{selectedPool.members} travelers</strong></div></div>
            <div className="group-quote-note"><BadgeIndianRupee size={15} /><span>Fare and airline terms are <strong>not yet confirmed</strong>.</span></div>
            <section className="group-unlock-preview" aria-label="Estimated group unlock preview">
              <div className="group-unlock-heading"><div><div className="eyebrow">GROUP BENEFITS PREVIEW</div><h4>Estimated Group Unlock Preview</h4></div><span className="group-estimate-tag">ESTIMATE</span></div>
              <div className="group-savings-tier"><span>{estimate.discountPercent ? `${estimate.discountPercent}% estimated group slab` : "No discount tier yet"}</span><strong>{selectedPool.members < 10 ? "Below 10 travelers" : selectedPool.members < 15 ? "10–14 travelers" : "15+ travelers"}</strong></div>
              <div className="group-savings-grid"><div><span>EST. SAVINGS / TRAVELER</span><strong>{formatRupees(estimate.savingsPerSeat)}</strong><small>From {formatRupees(selectedPool.baseFare)} base fare</small></div><div><span>EST. COHORT SAVINGS</span><strong>{formatRupees(estimate.totalSavings)}</strong><small>Across {selectedPool.members} travelers</small></div></div>
              <div className="group-perk-pills">{estimate.perks.map((perk) => <span key={perk.label} className={`group-perk-pill${perk.active ? " unlocked" : " locked"}`}><i>{perk.active ? "✓" : "○"}</i><span>{perk.label}</span><small>{perk.active ? "At this headcount" : `${perk.unlockAt}+ travelers`}</small></span>)}</div>
              <p className="group-unlock-disclaimer">Estimated group slab benefits — final tariff &amp; perks confirmed upon airline quote response.</p>
            </section>
            <button className="group-quote-button" onClick={openRequest}><FileText size={14} /> Prepare quote request <ArrowRight size={14} /></button>
          </section>
          <section className="card group-process-card"><div className="eyebrow">WHAT A REQUEST DOES</div><div className="group-process-step"><span className="process-number">01</span><div><strong>Collect group details</strong><small>Route, date, headcount, and contact.</small></div><CheckCircle2 size={15} /></div><div className="group-process-step"><span className="process-number">02</span><div><strong>Prepare a request summary</strong><small>For a team to share through an airline channel.</small></div><ArrowRight size={14} /></div><div className="group-process-step"><span className="process-number">03</span><div><strong>Wait for airline response</strong><small>Quote, terms, and availability need confirmation.</small></div><Clock3 size={14} /></div></section>
        </aside>
      </div>

      <div className="group-desk-lower-grid">
        <section className="card group-requests-card"><div className="card-heading-row"><div><div className="eyebrow">REQUEST ACTIVITY</div><h3>Group quote requests</h3></div><span className="ledger-count">{loadingRequests ? "Loading…" : `${requests.length} ${requests.length === 1 ? "request" : "requests"}`}</span></div>
          {requests.length ? <div className="group-request-list">{requests.map((request) => <article className="group-request-entry" key={request.id}><div className="group-request-icon"><Send size={15} /></div><div className="group-request-copy"><div><strong>{request.route}</strong><span className="request-demo-status">{request.request_status.toUpperCase()} · NOT SENT</span></div><span>{request.travel_date} · {request.traveler_count} travelers · Reference {request.reference}</span><small>Contact: {request.contact_email}{request.notes ? ` · ${request.notes}` : ""}</small><small>Estimated savings: {formatRupees(request.estimated_savings_per_seat)} / traveler · {formatRupees(request.estimated_total_savings)} cohort · {request.estimated_discount_percent}% slab</small><div className="group-request-saved-perks">{(request.estimated_perks ?? []).map((perk) => <span key={perk.label} className={perk.active ? "active" : ""}>{perk.active ? "✓ " : "○ "}{perk.label}</span>)}</div></div></article>)}</div> : <div className="group-empty-requests"><div><FileText size={17} /></div><span><strong>{loadingRequests ? "Loading saved requests…" : "No quote requests yet"}</strong><small>{loadingRequests ? "Fetching drafts from your account." : "Prepare a request to save a draft to your account."}</small></span></div>}
          <div className="group-requests-disclaimer"><ShieldCheck size={13} /><span>Quote drafts are saved to your account and aren’t sent to an airline.</span></div>
        </section>
        <section className="card group-terms-card"><div className="group-terms-icon"><Building2 size={17} /></div><div><div className="eyebrow">AIRLINE CONFIRMATION REQUIRED</div><h3>Keep every quote conditional</h3><p>Group fare availability, minimum traveler count, baggage rules, seats, payment deadlines, and change terms vary by airline and itinerary.</p><span><Check size={12} /> No booking or ticket is issued here</span></div></section>
      </div>
      <p className="group-live-announcement" aria-live="polite">{announcement}</p>

      {requestOpen && <div className="group-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) resetRequest(); }}><section className="group-request-modal" role="dialog" aria-modal="true" aria-labelledby="group-modal-title">
        <div className="group-modal-top"><div className="group-modal-icon"><FileText size={18} /></div><button className="group-modal-close" onClick={resetRequest} aria-label="Close quote request">×</button></div>
        {!submitted ? <><div className="eyebrow">GROUP QUOTE REQUEST</div><h2 id="group-modal-title">Prepare a group quote</h2><p className="group-modal-intro">Create a request draft for review. It won’t be sent to an airline from this page.</p>
          <form onSubmit={submitRequest}>
            <label className="group-form-label">Pool<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{pools.map((pool) => <option value={pool.id} key={pool.id}>{pool.route} · {pool.date}</option>)}</select></label>
            <div className="group-form-row"><label className="group-form-label">Travel date<input value={selectedPool.date} readOnly /></label><label className="group-form-label">Interested travelers<input value={selectedPool.members} readOnly /></label></div>
            <label className="group-form-label">Contact email<input type="email" value={contact} onChange={(event) => setContact(event.target.value)} placeholder="organizer@example.com" required /></label>
            <label className="group-form-label">Notes for the quote team <span>(optional)</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Flexible times, baggage needs, or other group preferences" rows={3} /></label>
            <div className="group-modal-disclaimer"><ShieldCheck size={14} /><span>Saving stores the route, estimated savings, and perks in your FarePool account. It does not contact an airline or create a booking.</span></div>
            {saveError && <p className="group-save-error" role="alert">{saveError}{!userId && <Link href="/auth?mode=login&next=%2Fgroup-desk"> Sign in</Link>}</p>}
            <div className="group-modal-actions"><button className="group-modal-cancel" type="button" onClick={resetRequest}>Cancel</button><button className="group-modal-submit" type="submit" disabled={saving}><Send size={14} /> {saving ? "Saving draft…" : "Prepare request"}</button></div>
          </form>
        </> : <div className="group-request-success"><div className="request-success-icon"><CheckCircle2 size={24} /></div><div className="eyebrow">REQUEST DRAFT CREATED</div><h2 id="group-modal-title">Request prepared</h2><p>Reference <strong>{savedRequest?.reference}</strong> is attached to <strong>{savedRequest?.route}</strong>.</p><div className="success-status-card"><span>Status</span><strong><i /> Draft saved · not sent</strong></div><div className="group-modal-disclaimer"><ShieldCheck size={14} /><span>No airline was contacted. No fare, seat, PNR, or booking has been created.</span></div><button className="group-modal-submit full" onClick={resetRequest}>Done</button></div>}
      </section></div>}
    </div>
  );
}
