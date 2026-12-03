"use client";

import { useState } from "react";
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

type Pool = { id: string; route: string; from: string; to: string; date: string; members: number; target: number; status: string; color: string };

const startingPools: Pool[] = [
  { id: "FP-2408", route: "Mumbai → New Delhi", from: "BOM", to: "DEL", date: "18 Dec 2026", members: 14, target: 20, status: "Growing", color: "blue" },
  { id: "FP-2411", route: "Bengaluru → Goa", from: "BLR", to: "GOI", date: "22 Dec 2026", members: 8, target: 12, status: "Collecting interest", color: "green" },
  { id: "FP-2396", route: "Delhi → Mumbai", from: "DEL", to: "BOM", date: "04 Jan 2027", members: 19, target: 20, status: "Quote can be prepared", color: "gold" },
];

export function GroupDesk() {
  const [pools, setPools] = useState(startingPools);
  const [selectedId, setSelectedId] = useState("FP-2408");
  const [requestOpen, setRequestOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const selectedPool = pools.find((pool) => pool.id === selectedId) ?? pools[0];
  const joinedTotal = pools.reduce((sum, pool) => sum + pool.members, 0);
  const readyCount = pools.filter((pool) => pool.members >= pool.target - 1).length;

  function openRequest() {
    setSubmitted(false);
    setRequestOpen(true);
  }

  function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = `DEMO-Q-${Math.floor(1000 + Math.random() * 9000)}`;
    setRequestId(id);
    setSubmitted(true);
    setAnnouncement(`Demo quote request ${id} created for ${selectedPool.route}.`);
  }

  function resetRequest() {
    setRequestOpen(false);
    setSubmitted(false);
    setContact("");
    setNotes("");
  }

  return (
    <div className="group-desk-page">
      <div className="group-desk-header">
        <div><div className="eyebrow">OPERATIONS OVERVIEW</div><h1>Group <span>desk</span></h1><p>Track traveler interest and prepare quote requests for airline review.</p></div>
        <button className="primary-button" onClick={openRequest}><Plus size={15} /> Prepare group quote request</button>
      </div>

      <div className="group-desk-demo-banner"><div><ShieldCheck size={16} /><span><strong>Demo workspace.</strong> Pool totals and quote requests are sample data saved only in this page session.</span></div><span>NO BOOKING CONNECTED</span></div>

      <div className="group-desk-metrics">
        <article className="card group-metric"><div className="group-metric-icon blue"><Users size={17} /></div><div><span>TRAVELERS ACROSS POOLS</span><strong>{joinedTotal}</strong><small>Sample member count</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon green"><Plane size={17} /></div><div><span>ACTIVE POOLS</span><strong>{pools.length}</strong><small>Routes being coordinated</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon gold"><FileText size={17} /></div><div><span>NEAR DEMO TARGET</span><strong>{readyCount}</strong><small>Targets are not airline thresholds</small></div></article>
        <article className="card group-metric"><div className="group-metric-icon violet"><Clock3 size={17} /></div><div><span>QUOTE REQUESTS</span><strong>{submitted ? "1" : "0"}</strong><small>Local demo requests only</small></div></article>
      </div>

      <div className="group-desk-grid">
        <section className="card pool-overview-card">
          <div className="card-heading-row"><div><div className="eyebrow">POOL OVERVIEW</div><h3>Coordinating groups</h3></div><span className="group-sample-tag">SAMPLE DATA</span></div>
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
            <button className="group-quote-button" onClick={openRequest}><FileText size={14} /> Prepare quote request <ArrowRight size={14} /></button>
          </section>
          <section className="card group-process-card"><div className="eyebrow">WHAT A REQUEST DOES</div><div className="group-process-step"><span className="process-number">01</span><div><strong>Collect group details</strong><small>Route, date, headcount, and contact.</small></div><CheckCircle2 size={15} /></div><div className="group-process-step"><span className="process-number">02</span><div><strong>Prepare a request summary</strong><small>For a team to share through an airline channel.</small></div><ArrowRight size={14} /></div><div className="group-process-step"><span className="process-number">03</span><div><strong>Wait for airline response</strong><small>Quote, terms, and availability need confirmation.</small></div><Clock3 size={14} /></div></section>
        </aside>
      </div>

      <div className="group-desk-lower-grid">
        <section className="card group-requests-card"><div className="card-heading-row"><div><div className="eyebrow">REQUEST ACTIVITY</div><h3>Group quote requests</h3></div><span className="ledger-count">{submitted ? "1 request" : "0 requests"}</span></div>
          {submitted ? <div className="group-request-entry"><div className="group-request-icon"><Send size={15} /></div><div className="group-request-copy"><div><strong>{selectedPool.route}</strong><span className="request-demo-status">DEMO · PREPARED</span></div><span>{selectedPool.date} · {selectedPool.members} travelers · Reference {requestId}</span><small>Contact: {contact}{notes ? ` · ${notes}` : ""}</small></div><span className="request-step">NOT SENT TO AIRLINE</span></div> : <div className="group-empty-requests"><div><FileText size={17} /></div><span><strong>No quote requests yet</strong><small>Choose a pool and prepare a request to see its demo status here.</small></span></div>}
          <div className="group-requests-disclaimer"><ShieldCheck size={13} /><span>“Prepared” means a local demo record only. No airline has received this request.</span></div>
        </section>
        <section className="card group-terms-card"><div className="group-terms-icon"><Building2 size={17} /></div><div><div className="eyebrow">AIRLINE CONFIRMATION REQUIRED</div><h3>Keep every quote conditional</h3><p>Group fare availability, minimum traveler count, baggage rules, seats, payment deadlines, and change terms vary by airline and itinerary.</p><span><Check size={12} /> No booking or ticket is issued here</span></div></section>
      </div>
      <p className="group-live-announcement" aria-live="polite">{announcement}</p>

      {requestOpen && <div className="group-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) resetRequest(); }}><section className="group-request-modal" role="dialog" aria-modal="true" aria-labelledby="group-modal-title">
        <div className="group-modal-top"><div className="group-modal-icon"><FileText size={18} /></div><button className="group-modal-close" onClick={resetRequest} aria-label="Close quote request">×</button></div>
        {!submitted ? <><div className="eyebrow">DEMO QUOTE REQUEST</div><h2 id="group-modal-title">Prepare a group quote</h2><p className="group-modal-intro">Create a sample request summary. It will not be sent to an airline or create a booking.</p>
          <form onSubmit={submitRequest}>
            <label className="group-form-label">Pool<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{pools.map((pool) => <option value={pool.id} key={pool.id}>{pool.route} · {pool.date}</option>)}</select></label>
            <div className="group-form-row"><label className="group-form-label">Travel date<input value={selectedPool.date} readOnly /></label><label className="group-form-label">Interested travelers<input value={selectedPool.members} readOnly /></label></div>
            <label className="group-form-label">Contact email<input type="email" value={contact} onChange={(event) => setContact(event.target.value)} placeholder="organizer@example.com" required /></label>
            <label className="group-form-label">Notes for the quote team <span>(optional)</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Flexible times, baggage needs, or other group preferences" rows={3} /></label>
            <div className="group-modal-disclaimer"><ShieldCheck size={14} /><span>This only creates a visible sample status in this browser. No message, payment, or reservation is made.</span></div>
            <div className="group-modal-actions"><button className="group-modal-cancel" type="button" onClick={resetRequest}>Cancel</button><button className="group-modal-submit" type="submit"><Send size={14} /> Create demo request</button></div>
          </form>
        </> : <div className="group-request-success"><div className="request-success-icon"><CheckCircle2 size={24} /></div><div className="eyebrow">DEMO RECORD CREATED</div><h2 id="group-modal-title">Request prepared</h2><p>Reference <strong>{requestId}</strong> is attached to <strong>{selectedPool.route}</strong>.</p><div className="success-status-card"><span>Status</span><strong><i /> Prepared locally · not sent</strong></div><div className="group-modal-disclaimer"><ShieldCheck size={14} /><span>No airline was contacted. No fare, seat, PNR, or booking has been created.</span></div><button className="group-modal-submit full" onClick={resetRequest}>Done</button></div>}
      </section></div>}
    </div>
  );
}
