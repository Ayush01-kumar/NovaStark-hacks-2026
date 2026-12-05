"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, CircleAlert, Clock3, Gem, ShieldCheck, UserRound, Users, WalletCards } from "lucide-react";
import { readCreatedPools, type CreatedPool } from "@/lib/pool-storage";
import { DEFAULT_PROFILE, PROFILE_UPDATED_EVENT, readFlyerProfile, saveFlyerProfile, type FlyerProfile } from "@/lib/profile-storage";

const tabs = [
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "pools", label: "My Pools & Trips", icon: Users },
  { id: "wallet", label: "Escrow Wallet", icon: WalletCards },
  { id: "black", label: "FareCraft BLACK", icon: Gem },
  { id: "locks", label: "Pending Escrow Locks", icon: Clock3 },
] as const;
type Tab = typeof tabs[number]["id"];

function PoolList({ pools }: { pools: CreatedPool[] }) {
  if (!pools.length) return <div className="account-empty"><Users size={18} /><strong>No pools saved in this browser yet.</strong><span>Create or join a pool in Explore Flights to see it here.</span><Link className="secondary-button" href="/explore">Explore flights</Link></div>;
  return <div className="account-pool-list">{pools.map((pool) => <article className="account-pool-card" key={pool.id}><div className="account-pool-top"><span className="account-route-code">{pool.origin} <i>→</i> {pool.destination}</span><span className="account-pool-status">Planning pool</span></div><div className="account-pool-details"><span>{new Date(`${pool.date}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span><span>{pool.timeFrom}–{pool.timeTo}</span><span>{pool.joined}/{pool.goal} coordination target</span><span>{pool.baggageKg} kg planned</span></div><p>This is a local planning record. No airline booking, seat, or PNR is attached.</p><Link href={`/dashboard?poolId=${encodeURIComponent(pool.id)}`}>Open pool command room →</Link></article>)}</div>;
}

function ProfileTab() {
  const [profile, setProfile] = useState<FlyerProfile>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);

  useEffect(() => setProfile(readFlyerProfile()), []);
  function update(key: "name" | "email" | "phone" | "gender" | "birthDate" | "nationality" | "city" | "state", value: string) {
    setProfile((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }
  function save() {
    saveFlyerProfile(profile);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3500);
  }
  const toggle = (key: keyof FlyerProfile["preferences"]) => setProfile((current) => ({ ...current, preferences: { ...current.preferences, [key]: !current.preferences[key] } }));

  return <>
    <div className="account-content-heading"><div><div className="eyebrow">FLYER DETAILS</div><h2>My Profile & Account Vault</h2><p>Your profile is saved on this device. It is not sent to an airline or used to issue a booking.</p></div><button className="primary-button account-save-button" onClick={save}><Check size={14} /> Save</button></div>
    {saved && <div className="account-save-toast" role="status"><Check size={14} /> Flyer profile saved on this device.</div>}
    <section className="account-panel"><div className="account-panel-heading"><div><h3>Identity & contact</h3><p>Only enter details you want to keep in this browser.</p></div><span className="account-state-tag"><ShieldCheck size={12} /> Not verified</span></div>
      <div className="account-form-grid"><label>Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" /></label><label>Gender<select value={profile.gender} onChange={(event) => update("gender", event.target.value)}><option value="">Choose if you want</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label><label>Date of birth<input type="date" value={profile.birthDate} onChange={(event) => update("birthDate", event.target.value)} /></label><label>Nationality<input value={profile.nationality} onChange={(event) => update("nationality", event.target.value)} /></label><label>Home / campus city<input value={profile.city} onChange={(event) => update("city", event.target.value)} placeholder="City" /></label><label>State<input value={profile.state} onChange={(event) => update("state", event.target.value)} placeholder="State / region" /></label><label>Mobile number<input type="tel" value={profile.phone} onChange={(event) => update("phone", event.target.value)} placeholder="Add a contact number" /></label><label>Student / work email<input type="email" value={profile.email} onChange={(event) => update("email", event.target.value)} placeholder="name@example.com" /></label></div>
    </section>
    <section className="account-panel"><div className="account-panel-heading"><div><h3>Identity documents</h3><p>Documents are not collected or uploaded in this preview.</p></div></div><div className="account-document-note"><CircleAlert size={15} /><span>Government ID, PAN, and passport upload are not connected. Don’t enter sensitive document numbers here.</span></div></section>
    <section className="account-panel"><div className="account-panel-heading"><div><h3>Travel preferences</h3><p>Saved with your profile; no automatic action is connected.</p></div></div><div className="account-preference-list">{([["baggage", "Share spare baggage interest", "Let your pool know if you may have unused baggage allowance."], ["cab", "Match for onward transport", "Show interest in coordinating an airport ride."], ["escrow", "Prefer refundable payment terms", "Ask for refundable terms if a verified provider supports them."]] as const).map(([key, title, detail]) => <label className="account-preference" key={key}><span><strong>{title}</strong><small>{detail}</small></span><input type="checkbox" checked={profile.preferences[key]} onChange={() => toggle(key)} aria-label={title} /></label>)}</div></section>
  </>;
}

function StatusTab({ tab }: { tab: Exclude<Tab, "profile" | "pools"> }) {
  const config = {
    wallet: { icon: WalletCards, title: "Escrow Wallet", intro: "No payment provider is connected to this app.", status: "No deposits or refunds have been processed.", action: "Open Split & pay", href: "/wallet" },
    black: { icon: Gem, title: "FareCraft BLACK", intro: "Perk eligibility has not been confirmed.", status: "Lounge, seat, and group fare benefits depend on airline terms and provider confirmation.", action: "Review pool perks", href: "/perks" },
    locks: { icon: Clock3, title: "Pending Escrow Locks", intro: "No escrow locks are active.", status: "This preview cannot collect deposits, schedule balances, or transfer seats.", action: "View payment flow", href: "/wallet" },
  }[tab];
  const Icon = config.icon;
  return <div className="account-status-card"><span className="account-status-icon"><Icon size={19} /></span><div className="eyebrow">ACCOUNT STATUS</div><h2>{config.title}</h2><p>{config.intro}</p><div className="account-status-detail"><BadgeCheck size={14} />{config.status}</div><Link className="secondary-button" href={config.href}>{config.action} →</Link></div>;
}

export function AccountVault({ initialTab = "profile" }: { initialTab?: string }) {
  const activeTab: Tab = tabs.some((tab) => tab.id === initialTab) ? initialTab as Tab : "profile";
  const [pools, setPools] = useState<CreatedPool[]>([]);
  useEffect(() => {
    const refresh = () => setPools(readCreatedPools());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("farecraft:pools-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("farecraft:pools-updated", refresh);
    };
  }, []);
  const activeLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? "My Profile";

  return <div className="account-vault-page"><header className="account-vault-header"><div><div className="eyebrow">ACCOUNT SETTINGS</div><h1>Account vault</h1><p>Manage your saved flyer profile and review the current state of your travel plans.</p></div><span className="account-local-pill"><span /> SAVED ON THIS DEVICE</span></header><div className="account-vault-layout"><aside className="account-settings-sidebar"><div className="eyebrow">ACCOUNT SETTINGS</div><nav>{tabs.map(({ id, label, icon: Icon }) => <Link key={id} href={`/account?tab=${id}`} className={`account-settings-tab${activeTab === id ? " active" : ""}`}><Icon size={15} /><span>{label}</span>{id === "pools" && <span className="account-tab-count">{pools.length}</span>}</Link>)}</nav><button className="account-logout" type="button" disabled>Sign out <span>Authentication is not connected</span></button></aside><main className="account-vault-main"><div className="account-tab-title"><span>{activeLabel}</span><span className="account-preview-tag">PREVIEW</span></div>{activeTab === "profile" ? <ProfileTab /> : activeTab === "pools" ? <><div className="account-content-heading"><div><div className="eyebrow">YOUR TRAVEL PLANS</div><h2>My Pools & Trips</h2><p>Only pools saved by this browser are listed here.</p></div></div><PoolList pools={pools} /></> : <StatusTab tab={activeTab} />}</main></div></div>;
}
