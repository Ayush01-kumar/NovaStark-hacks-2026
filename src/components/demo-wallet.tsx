"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  LockKeyhole,
  Plane,
  RotateCcw,
  ShieldCheck,
  Ticket,
  WalletCards,
} from "lucide-react";

type DemoState = "searching" | "held" | "refunded";
type LedgerEntry = { id: string; title: string; detail: string; amount: string; kind: "hold" | "refund" };

const DEMO_AMOUNT = 1000;

function DemoPass({ state }: { state: DemoState }) {
  const qrPattern = Array.from({ length: 81 }, (_, index) => {
    const row = Math.floor(index / 9);
    const column = index % 9;
    const inFinder = (row < 3 && column < 3) || (row < 3 && column > 5) || (row > 5 && column < 3);
    return inFinder ? (row === 1 || column === 1 || (row === 7 && column < 3) ? true : index % 2 === 0) : (index * 11 + row * 7 + column) % 4 < 2;
  });

  return (
    <section className="demo-pass-card" aria-label="FarePool demo pass">
      <div className="demo-pass-glow" />
      <div className="demo-pass-header"><div className="demo-pass-brand"><div className="brand-mark"><Plane size={14} /></div><strong>farepool<span>.</span></strong></div><span className="demo-pass-stamp">DEMO ONLY</span></div>
      <div className="demo-pass-banner">NOT A TICKET · NOT A PNR</div>
      <div className="demo-pass-route"><div><span>FROM</span><strong>BOM</strong><small>Mumbai</small></div><div className="demo-pass-path"><span /><Plane size={18} /><span /></div><div><span>TO</span><strong>DEL</strong><small>New Delhi</small></div></div>
      <div className="demo-pass-details"><div><span>TRAVEL DATE</span><strong>18 Dec 2026</strong></div><div><span>TIME WINDOW</span><strong>Morning</strong></div><div><span>POOL STATUS</span><strong>{state === "refunded" ? "Demo refunded" : state === "held" ? "Demo hold active" : "Group quote pending"}</strong></div><div><span>REFERENCE</span><strong className="demo-pass-reference">FP-DEMO-1812</strong></div></div>
      <div className="demo-pass-separator"><i /><span /><i /></div>
      <div className="demo-pass-footer"><div><strong>Pool coordination pass</strong><span>For prototype demonstration only</span><small>No airline booking has been made.</small></div><div className="demo-code" aria-label="Decorative sample code, not scannable">{qrPattern.map((filled, index) => <i className={filled ? "filled" : ""} key={index} />)}</div></div>
      <div className="demo-pass-bottom"><ShieldCheck size={13} /><span>FarePool simulation · no travel authorization</span></div>
    </section>
  );
}

function StateStep({ label, detail, state, complete, current }: { label: string; detail: string; state: string; complete: boolean; current: boolean }) {
  return <div className={`wallet-state-step${complete ? " complete" : ""}${current ? " current" : ""}`}><div className="wallet-step-marker">{complete ? <Check size={12} /> : current ? <span /> : null}</div><div className="wallet-step-copy"><strong>{label}</strong><span>{detail}</span></div><code>{state}</code></div>;
}

export function DemoWallet() {
  const [state, setState] = useState<DemoState>("searching");
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [announcement, setAnnouncement] = useState("");

  function simulateHold() {
    if (state !== "searching") return;
    setState("held");
    setEntries([{ id: "hold-1", title: "Simulated deposit hold", detail: "Demo transaction · no money collected", amount: `₹${DEMO_AMOUNT.toLocaleString("en-IN")}`, kind: "hold" }]);
    setAnnouncement("Demo deposit hold created. No payment was taken.");
  }

  function simulateRefund() {
    if (state !== "held") return;
    setState("refunded");
    setEntries((current) => [...current, { id: "refund-1", title: "Simulated auto-refund", detail: "Demo pool expired · mock hold released", amount: `+₹${DEMO_AMOUNT.toLocaleString("en-IN")}`, kind: "refund" }]);
    setAnnouncement("Demo pool expired. The simulated hold was released.");
  }

  function resetDemo() {
    setState("searching");
    setEntries([]);
    setAnnouncement("Wallet demo reset.");
  }

  const depositHeld = state === "held";
  const refunded = state === "refunded";

  return (
    <div className="wallet-page">
      <div className="wallet-page-heading"><div><div className="eyebrow">SPLIT & PAY</div><h1>Demo wallet <span>and checkout</span></h1><p>See how a refundable commitment could work before any real payment flow exists.</p></div><div className="wallet-protection-chip"><ShieldCheck size={15} /> SIMULATION ONLY</div></div>

      <div className="wallet-safety-banner"><div className="wallet-safety-icon"><LockKeyhole size={16} /></div><div><strong>No money moves in this demo.</strong><span>There is no card or UPI connection. The ₹1,000 amount below is an example state only, not a real charge, escrow, or airline deposit.</span></div><span className="wallet-demo-tag">DEMO</span></div>

      <div className="wallet-layout">
        <div className="wallet-main-column">
          <section className="card wallet-checkout-card">
            <div className="wallet-card-heading"><div><div className="eyebrow">POOL COMMITMENT</div><h2>Try the deposit and refund flow</h2><p>Use the buttons to see both outcomes. These actions only change the local demo state.</p></div><div className="round-icon blue"><WalletCards size={17} /></div></div>
            <div className="wallet-amount-panel"><div className="wallet-amount-icon"><CircleDollarSign size={19} /></div><div className="wallet-amount-copy"><span>EXAMPLE REFUNDABLE HOLD</span><strong>₹1,000</strong><small>Fixed demo amount · not an airline quote</small></div><div className={`wallet-hold-status ${state}`}><i />{state === "searching" ? "Not started" : state === "held" ? "Demo hold active" : "Demo hold released"}</div></div>

            <div className="wallet-actions">
              <button className="wallet-primary-action" onClick={simulateHold} disabled={state !== "searching"}><LockKeyhole size={15} />{state === "searching" ? "Simulate refundable hold" : "Hold simulated"}</button>
              <button className="wallet-secondary-action" onClick={simulateRefund} disabled={state !== "held"}><ArrowDownLeft size={15} />Simulate pool expiry & refund</button>
              <button className="wallet-reset-action" onClick={resetDemo} disabled={state === "searching"}><RotateCcw size={14} />Reset</button>
            </div>
            <p className="wallet-action-caption"><ShieldCheck size={13} /> A real payment hold would require a payment provider and approved funds flow.</p>
            <div className="wallet-announcement" aria-live="polite">{announcement}</div>
          </section>

          <section className="card wallet-flow-card">
            <div className="card-heading-row"><div><div className="eyebrow">DEMO STATE MACHINE</div><h3>Follow the money state</h3></div><span className={`wallet-state-badge ${state}`}>{state === "searching" ? "SEARCHING" : state === "held" ? "DEPOSIT_HELD · DEMO" : "AUTO_REFUNDED · DEMO"}</span></div>
            <div className="wallet-state-list">
              <StateStep label="Pool is searching" detail="No payment action has happened." state="SEARCHING" complete current={state === "searching"} />
              <StateStep label="Example hold created" detail="The UI records a mock hold; no bank is contacted." state="DEMO_HOLD" complete={depositHeld || refunded} current={depositHeld} />
              <StateStep label="Pool expiry simulated" detail="This button stands in for an unfilled pool timeout." state="DEMO_EXPIRED" complete={refunded} current={depositHeld} />
              <StateStep label="Mock refund released" detail="The ledger adds a simulated release entry." state="DEMO_REFUNDED" complete={refunded} current={false} />
            </div>
            <div className="wallet-external-step"><div className="external-step-icon"><Ticket size={15} /></div><div><strong>Airline quote and ticketing happen separately</strong><span>This demo cannot issue an airline PNR or e-ticket. The pass at right is only a visual prototype.</span></div><span className="external-pending">NOT CONNECTED</span></div>
          </section>

          <section className="card wallet-ledger-card">
            <div className="card-heading-row"><div><div className="eyebrow">WALLET ACTIVITY</div><h3>Demo transaction ledger</h3></div><span className="ledger-count">{entries.length} {entries.length === 1 ? "entry" : "entries"}</span></div>
            {entries.length ? <div className="ledger-entries">{entries.map((entry) => <div className="ledger-row" key={entry.id}><div className={`ledger-entry-icon ${entry.kind}`}>{entry.kind === "hold" ? <Clock3 size={15} /> : <ArrowDownLeft size={15} />}</div><div className="ledger-entry-copy"><strong>{entry.title}</strong><span>{entry.detail}</span><small>{entry.id.toUpperCase()} · SIMULATED</small></div><strong className={`ledger-amount ${entry.kind}`}>{entry.amount}</strong></div>)}</div> : <div className="ledger-empty"><div className="ledger-empty-icon"><WalletCards size={18} /></div><div><strong>No demo transactions yet</strong><span>Simulate a hold to add an example ledger entry.</span></div></div>}
            <div className="ledger-footer"><ShieldCheck size={13} /><span>These entries exist only in this browser session and are not financial records.</span></div>
          </section>
        </div>

        <aside className="wallet-side-column">
          <DemoPass state={state} />
          <section className="card wallet-trip-summary">
            <div className="eyebrow">POOL SUMMARY</div>
            <div className="wallet-trip-route"><strong>BOM</strong><Plane size={15} /><strong>DEL</strong><span>14 / 20</span></div>
            <p>18 Dec 2026 · Morning window</p>
            <div className="wallet-trip-quote"><span>Group quote</span><strong>Pending airline confirmation</strong></div>
            <div className="wallet-trip-note"><ShieldCheck size={13} /><span>No fare or seat is locked by the demo hold.</span></div>
          </section>
          <div className="wallet-help-card"><div className="wallet-help-icon"><CheckCircle2 size={16} /></div><div><strong>What is this screen for?</strong><span>Showing the intended hold and refund experience while keeping every financial action simulated.</span></div><ArrowRight size={14} /></div>
        </aside>
      </div>
    </div>
  );
}
