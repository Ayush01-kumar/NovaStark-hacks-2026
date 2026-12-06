"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { BadgeCheck, Check, CircleAlert, Clock3, Gem, ShieldCheck, UserRound, Users, WalletCards } from "lucide-react";
import { readCreatedPools, type CreatedPool } from "@/lib/pool-storage";
import { DEFAULT_PROFILE, type FlyerProfile } from "@/lib/profile-storage";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { PhoneNumberField } from "@/components/phone-number-field";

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

function profileFromUser(user: User): FlyerProfile {
  const metadata = user.user_metadata ?? {};
  const preferences = metadata.preferences && typeof metadata.preferences === "object" ? metadata.preferences as Record<string, unknown> : {};
  return {
    name: String(metadata.full_name ?? metadata.name ?? ""), email: user.email ?? "", phone: String(metadata.phone ?? ""),
    gender: String(metadata.gender ?? ""), birthDate: String(metadata.birth_date ?? ""), nationality: String(metadata.nationality ?? "India"),
    city: String(metadata.city ?? ""), state: String(metadata.state ?? ""),
    preferences: { baggage: preferences.baggage !== false, cab: preferences.cab !== false, escrow: preferences.escrow !== false },
  };
}

function ProfileTab({ user, onUserUpdated }: { user: User; onUserUpdated: (user: User) => void }) {
  const [profile, setProfile] = useState<FlyerProfile>(DEFAULT_PROFILE);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => setProfile(profileFromUser(user)), [user]);
  function update(key: "name" | "email" | "phone" | "gender" | "birthDate" | "nationality" | "city" | "state", value: string) {
    setProfile((current) => ({ ...current, [key]: value }));
    setMessage("");
  }
  async function save() {
    if (!profile.name.trim()) { setMessage("Enter your name before saving the profile."); return; }
    const client = createClient();
    if (!client) { setMessage("Supabase is not configured. Profile changes cannot be saved yet."); return; }
    setSaving(true);
    setMessage("");
    const { data, error } = await client.auth.updateUser({ data: {
      full_name: profile.name.trim(), phone: profile.phone, gender: profile.gender, birth_date: profile.birthDate,
      nationality: profile.nationality, city: profile.city, state: profile.state, preferences: profile.preferences,
    } });
    setSaving(false);
    if (error) { setMessage(error.message); return; }
    onUserUpdated(data.user);
    setMessage("Profile updated in your Supabase account.");
  }
  const toggle = (key: keyof FlyerProfile["preferences"]) => { setProfile((current) => ({ ...current, preferences: { ...current.preferences, [key]: !current.preferences[key] } })); setMessage(""); };

  return <>
    <div className="account-content-heading"><div><div className="eyebrow">FLYER DETAILS</div><h2>My Profile & Account Vault</h2><p>Saved to your Supabase account. These details are not sent to an airline by this app.</p></div><button className="primary-button account-save-button" onClick={save} disabled={saving}><Check size={14} /> {saving ? "Saving…" : "Save"}</button></div>
    {message && <div className={`account-save-toast${message.startsWith("Profile updated") ? "" : " error"}`} role="status">{message.startsWith("Profile updated") ? <Check size={14} /> : <CircleAlert size={14} />} {message}</div>}
    <section className="account-panel"><div className="account-panel-heading"><div><h3>Identity & contact</h3><p>Account data is stored with Supabase Auth metadata.</p></div><span className={`account-state-tag${user.email_confirmed_at ? " verified" : ""}`}><ShieldCheck size={12} /> {user.email_confirmed_at ? "Email confirmed" : "Confirmation pending"}</span></div>
      <div className="account-form-grid"><label>Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" required /></label><label>Gender<select value={profile.gender} onChange={(event) => update("gender", event.target.value)}><option value="">Choose if you want</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label><label>Date of birth<input type="date" value={profile.birthDate} onChange={(event) => update("birthDate", event.target.value)} /></label><label>Nationality<input value={profile.nationality} onChange={(event) => update("nationality", event.target.value)} /></label><label>Home / campus city<input value={profile.city} onChange={(event) => update("city", event.target.value)} placeholder="City" /></label><label>State<input value={profile.state} onChange={(event) => update("state", event.target.value)} placeholder="State / region" /></label><label>Mobile number<PhoneNumberField value={profile.phone} onChange={(value) => update("phone", value)} /></label><label>Account email<input type="email" value={profile.email} readOnly disabled /></label></div>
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
  const router = useRouter();
  const activeTab: Tab = tabs.some((tab) => tab.id === initialTab) ? initialTab as Tab : "profile";
  const [pools, setPools] = useState<CreatedPool[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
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
  useEffect(() => {
    const client = createClient();
    if (!client) { setAuthNotice("Add the Supabase project URL and publishable key to .env.local to enable account access."); setAuthReady(true); return; }
    let redirected = false;
    const requireAccount = () => {
      if (redirected) return;
      redirected = true;
      const next = `${window.location.pathname}${window.location.search}`;
      router.replace(`/auth?mode=login&next=${encodeURIComponent(next)}`);
    };
    client.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) requireAccount();
      else setUser(data.user);
      setAuthReady(true);
    });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) requireAccount();
      else setUser(session.user);
    });
    return () => subscription.unsubscribe();
  }, [router]);
  const activeLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? "My Profile";

  async function signOut() {
    const client = createClient();
    if (client) await client.auth.signOut();
    router.replace("/");
    router.refresh();
  }

  if (!authReady || !isSupabaseConfigured || !user) return <div className="account-vault-page"><div className="account-status-card"><span className="account-status-icon"><ShieldCheck size={19} /></span><div className="eyebrow">SUPABASE ACCOUNT</div><h2>{!isSupabaseConfigured ? "Backend setup needed" : "Checking your session"}</h2><p>{authNotice || "Your signed-in account is required to view profile details."}</p>{!isSupabaseConfigured && <Link className="secondary-button" href="/">Back to home</Link>}</div></div>;

  return <div className="account-vault-page"><header className="account-vault-header"><div><div className="eyebrow">ACCOUNT SETTINGS</div><h1>Account vault</h1><p>Manage your saved flyer profile and review the current state of your travel plans.</p></div><span className="account-local-pill"><span /> SUPABASE ACCOUNT</span></header><div className="account-vault-layout"><aside className="account-settings-sidebar"><div className="eyebrow">ACCOUNT SETTINGS</div><nav>{tabs.map(({ id, label, icon: Icon }) => <Link key={id} href={`/account?tab=${id}`} className={`account-settings-tab${activeTab === id ? " active" : ""}`}><Icon size={15} /><span>{label}</span>{id === "pools" && <span className="account-tab-count">{pools.length}</span>}</Link>)}</nav><button className="account-logout" type="button" onClick={signOut}>Sign out <span>End this Supabase session</span></button></aside><main className="account-vault-main"><div className="account-tab-title"><span>{activeLabel}</span><span className="account-preview-tag">ACCOUNT</span></div>{activeTab === "profile" ? <ProfileTab user={user} onUserUpdated={setUser} /> : activeTab === "pools" ? <><div className="account-content-heading"><div><div className="eyebrow">YOUR TRAVEL PLANS</div><h2>My Pools & Trips</h2><p>Pool records are currently saved in this browser.</p></div></div><PoolList pools={pools} /></> : <StatusTab tab={activeTab} />}</main></div></div>;
}
