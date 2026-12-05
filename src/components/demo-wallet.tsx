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
    <section className="demo-pass-card" aria-label="FarePool trip summary">
      <div className="demo-pass-glow" />
      <div className="demo-pass-header"><div className="demo-pass-brand"><div className="brand-mark"><Plane size={14} /></div><strong>farepool<span>.</span></strong></div><span className="demo-pass-stamp">TRIP SUMMARY</span></div>
      <div className="demo-pass-banner">NOT A TICKET · NOT A PNR</div>
      <div className="demo-pass-route"><div><span>FROM</span><strong>BOM</strong><small>Mumbai</small></div><div className="demo-pass-path"><span /><Plane size={18} /><span /></div><div><span>TO</span><strong>DEL</strong><small>New Delhi</small></div></div>
      <div className="demo-pass-details"><div><span>TRAVEL DATE</span><strong>18 Dec 2026</strong></div><div><span>TIME WINDOW</span><strong>06:00–11:00 AM</strong></div><div><span>POOL STATUS</span><strong>{state === "refunded" ? "Refund previewed" : state === "held" ? "Hold preview active" : "Group quote pending"}</strong></div><div><span>REFERENCE</span><strong className="demo-pass-reference">FP-PLAN-1812</strong></div></div>
      <div className="demo-pass-separator"><i /><span /><i /></div>
      <div className="demo-pass-footer"><div><strong>Group trip plan</strong><span>Traveler coordination summary</span><small>No airline booking has been made.</small></div><div className="demo-code" aria-label="Decorative code graphic, not scannable">{qrPattern.map((filled, index) => <i className={filled ? "filled" : ""} key={index} />)}</div></div>
      <div className="demo-pass-bottom"><ShieldCheck size={13} /><span>Planning summary · no travel authorization</span></div>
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
    setEntries([{ id: "hold-1", title: "Refundable hold preview", detail: "No payment method used · no funds moved", amount: `₹${DEMO_AMOUNT.toLocaleString("en-IN")}`, kind: "hold" }]);
    setAnnouncement("Hold preview shown. No payment was taken.");
  }

  function simulateRefund() {
    if (state !== "held") return;
    setState("refunded");
    setEntries((current) => [...current, { id: "refund-1", title: "Refund step preview", detail: "No payment provider connected · no funds moved", amount: `+₹${DEMO_AMOUNT.toLocaleString("en-IN")}`, kind: "refund" }]);
    setAnnouncement("Refund preview shown. No money was moved.");
  }

  function resetDemo() {
    setState("searching");
    setEntries([]);
    setAnnouncement("Wallet preview reset.");
  }

  const depositHeld = state === "held";
  const refunded = state === "refunded";

  return (
    <div className="wallet-page">
      <div className="wallet-page-heading"><div><div className="eyebrow">SPLIT & PAY</div><h1>Wallet <span>and checkout</span></h1><p>Review the refundable commitment flow for your group.</p></div></div>

      <div className="wallet-safety-banner"><div className="wallet-safety-icon"><LockKeyhole size={16} /></div><div><strong>No payment is taken on this page.</strong><span>The ₹1,000 amount is an example only. No card, UPI, escrow, or airline deposit is connected.</span></div></div>

      <div className="wallet-layout">
        <div className="wallet-main-column">
          <section className="card wallet-checkout-card">
            <div className="wallet-card-heading"><div><div className="eyebrow">POOL COMMITMENT</div><h2>Refundable hold</h2><p>Preview each step. These controls do not contact a payment provider.</p></div><div className="round-icon blue"><WalletCards size={17} /></div></div>
            <div className="wallet-amount-panel"><div className="wallet-amount-icon"><CircleDollarSign size={19} /></div><div className="wallet-amount-copy"><span>EXAMPLE HOLD AMOUNT</span><strong>₹1,000</strong><small>Illustrative amount · not an airline quote</small></div><div className={`wallet-hold-status ${state}`}><i />{state === "searching" ? "Not started" : state === "held" ? "Hold preview" : "Refund preview"}</div></div>

            <div className="wallet-actions">
              <button className="wallet-primary-action" onClick={simulateHold} disabled={state !== "searching"}><LockKeyhole size={15} />{state === "searching" ? "Preview refundable hold" : "Hold previewed"}</button>
              <button className="wallet-secondary-action" onClick={simulateRefund} disabled={state !== "held"}><ArrowDownLeft size={15} />Preview expiry & refund</button>
              <button className="wallet-reset-action" onClick={resetDemo} disabled={state === "searching"}><RotateCcw size={14} />Reset</button>
            </div>
            <p className="wallet-action-caption"><ShieldCheck size={13} /> A real hold or refund requires an approved payment provider.</p>
            <div className="wallet-announcement" aria-live="polite">{announcement}</div>
          </section>

          <section className="card wallet-flow-card">
            <div className="card-heading-row"><div><div className="eyebrow">PAYMENT FLOW</div><h3>Hold and refund status</h3></div><span className={`wallet-state-badge ${state}`}>{state === "searching" ? "SEARCHING" : state === "held" ? "HOLD PREVIEW" : "REFUND PREVIEW"}</span></div>
            <div className="wallet-state-list">
              <StateStep label="Pool is searching" detail="No payment action has happened." state="SEARCHING" complete current={state === "searching"} />
              <StateStep label="Hold previewed" detail="No bank or payment provider is contacted." state="HOLD_PREVIEW" complete={depositHeld || refunded} current={depositHeld} />
              <StateStep label="Pool expiry previewed" detail="Shows what would happen if a pool timed out." state="EXPIRY_PREVIEW" complete={refunded} current={depositHeld} />
              <StateStep label="Refund step previewed" detail="No real payment is released or returned." state="REFUND_PREVIEW" complete={refunded} current={false} />
            </div>
            <div className="wallet-external-step"><div className="external-step-icon"><Ticket size={15} /></div><div><strong>Airline quote and ticketing happen separately</strong><span>This screen cannot issue an airline PNR or e-ticket. The trip summary is not a travel document.</span></div><span className="external-pending">NOT CONNECTED</span></div>
          </section>

          <section className="card wallet-ledger-card">
            <div className="card-heading-row"><div><div className="eyebrow">WALLET ACTIVITY</div><h3>Transaction history</h3></div><span className="ledger-count">{entries.length} {entries.length === 1 ? "entry" : "entries"}</span></div>
            {entries.length ? <div className="ledger-entries">{entries.map((entry) => <div className="ledger-row" key={entry.id}><div className={`ledger-entry-icon ${entry.kind}`}>{entry.kind === "hold" ? <Clock3 size={15} /> : <ArrowDownLeft size={15} />}</div><div className="ledger-entry-copy"><strong>{entry.title}</strong><span>{entry.detail}</span><small>{entry.id.toUpperCase()} · PREVIEW</small></div><strong className={`ledger-amount ${entry.kind}`}>{entry.amount}</strong></div>)}</div> : <div className="ledger-empty"><div className="ledger-empty-icon"><WalletCards size={18} /></div><div><strong>No activity yet</strong><span>Preview a hold to view the activity states.</span></div></div>}
            <div className="ledger-footer"><ShieldCheck size={13} /><span>Activity shown here is not a financial record.</span></div>
          </section>
        </div>

        <aside className="wallet-side-column">
          <DemoPass state={state} />
          <section className="card wallet-trip-summary">
            <div className="eyebrow">POOL SUMMARY</div>
            <div className="wallet-trip-route"><strong>BOM</strong><Plane size={15} /><strong>DEL</strong><span>14 / 20</span></div>
            <p>18 Dec 2026 · 06:00–11:00 AM</p>
            <div className="wallet-trip-quote"><span>Group quote</span><strong>Pending airline confirmation</strong></div>
            <div className="wallet-trip-note"><ShieldCheck size={13} /><span>No fare or seat is locked by the preview.</span></div>
          </section>
          <div className="wallet-help-card"><div className="wallet-help-icon"><CheckCircle2 size={16} /></div><div><strong>About this flow</strong><span>Explore the intended hold and refund steps. No financial action is performed.</span></div><ArrowRight size={14} /></div>
        </aside>
      </div>
    </div>
  );
}
