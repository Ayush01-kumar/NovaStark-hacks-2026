"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Mail,
  MessageCircle,
  Plane,
  ShieldCheck,
  TicketCheck,
  WalletCards,
} from "lucide-react";

const footerColumns = [
  {
    title: "Explore pools",
    links: [
      { label: "Search routes", href: "/explore" },
      { label: "My pools", href: "/dashboard" },
      { label: "Start a group quote", href: "/group-desk" },
      { label: "Browse travel plans", href: "/explore" },
    ],
  },
  {
    title: "Group planning",
    links: [
      { label: "Group milestones", href: "/dashboard" },
      { label: "Baggage & seat preferences", href: "/perks" },
      { label: "Airport ride interest", href: "/dashboard" },
      { label: "Perks & offers", href: "/perks" },
    ],
  },
  {
    title: "Safety & clarity",
    links: [
      { label: "Quote request flow", href: "/group-desk" },
      { label: "Wallet preview", href: "/wallet" },
      { label: "Fare & airline terms", href: "/explore" },
      { label: "Prototype notice", href: "#footer-notice" },
    ],
  },
  {
    title: "Help & account",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Visit group desk", href: "/group-desk" },
      { label: "Create an account", href: "/auth?mode=signup" },
      { label: "Log in", href: "/auth?mode=login" },
    ],
  },
];

export function SiteFooter() {
  const [alertMessage, setAlertMessage] = useState("");

  function handleAlertSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAlertMessage("Route alerts aren’t connected in this preview, so your email wasn’t saved.");
    event.currentTarget.reset();
  }

  return (
    <footer className="landing-footer">
      <div className="footer-benefits-strip" aria-label="FarePool planning notes">
        <div className="footer-benefit"><span className="footer-benefit-icon green"><ShieldCheck size={15} /></span><div><strong>Clear planning status</strong><small>Quotes, fares, and benefits stay unconfirmed until a provider verifies them.</small></div></div>
        <div className="footer-benefit"><span className="footer-benefit-icon blue"><Plane size={15} /></span><div><strong>Airline terms come first</strong><small>FarePool helps coordinate a group quote; it doesn’t issue airline tickets.</small></div></div>
        <div className="footer-benefit"><span className="footer-benefit-icon gold"><WalletCards size={15} /></span><div><strong>Payment preview only</strong><small>The wallet screens don’t collect, hold, or refund money.</small></div></div>
      </div>

      <div className="footer-main-grid">
        <div className="footer-brand-column">
          <Link className="public-brand footer-brand" href="/" aria-label="FarePool home">
            <span className="brand-mark"><Plane size={16} strokeWidth={2.4} /></span>
            <span className="public-brand-copy"><strong>farepool<span>.</span></strong><small>GROUP TRAVEL</small></span>
          </Link>
          <p>Plan flights together, coordinate group preferences, and review the airline’s terms before making travel decisions.</p>

          <div className="footer-alert-block">
            <label htmlFor="footer-alert-email">ROUTE FARE-DROP ALERTS</label>
            <form className="footer-alert-form" onSubmit={handleAlertSubmit}>
              <Mail size={14} aria-hidden="true" />
              <input id="footer-alert-email" type="email" placeholder="Enter your email" required autoComplete="email" />
              <button type="submit" aria-label="Request route alerts">Notify me <ArrowRight size={13} /></button>
            </form>
            <small className="footer-alert-note">Alerts aren’t connected yet; this preview won’t save your email.</small>
            {alertMessage && <span className="footer-alert-feedback" role="status"><Check size={12} />{alertMessage}</span>}
          </div>

          <Link className="footer-support-card" href="/group-desk">
            <span className="footer-support-icon"><MessageCircle size={15} /></span>
            <span className="footer-support-copy"><strong>Group planning support</strong><small>Open the group desk preview</small></span>
            <span className="footer-preview-status"><i /> PREVIEW</span>
          </Link>

          <div className="footer-follow"><span>FOLLOW FAREPOOL</span><div className="footer-social-chips" aria-label="Social profiles are not connected in this preview">
            <span><img className="footer-social-icon" src="/social/instagram.svg" alt="" /> Instagram</span><span><b className="footer-social-letter linkedin-mark">in</b> LinkedIn</span><span><img className="footer-social-icon" src="/social/whatsapp.svg" alt="" /> WhatsApp Community</span>
          </div><small>Social profiles aren’t connected yet.</small></div>
        </div>

        {footerColumns.map((column) => <nav className="footer-link-column" aria-label={column.title} key={column.title}>
          <h2>{column.title}</h2>
          {column.links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
        </nav>)}
      </div>

      <div className="footer-bottom-row" id="footer-notice">
        <p>© 2026 FarePool. Planning preview only—no fare, seat, booking, or airline benefit is confirmed here.</p>
        <nav aria-label="Footer information links"><Link href="#footer-notice">Prototype notice</Link><Link href="/group-desk">Airline quote flow</Link><Link href="/wallet">Wallet preview</Link><Link href="/auth">Contact & account</Link></nav>
        <Link className="footer-desk-status" href="/group-desk"><BadgeCheck size={13} /><span>Group desk <strong>PREVIEW</strong></span></Link>
      </div>
      <div className="footer-final-note"><TicketCheck size={12} /> A pool plan isn’t a ticket or PNR. Airline confirmation is required before booking.</div>
    </footer>
  );
}
