"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { BadgeCheck, ChevronDown, Clock3, Gem, LogOut, UserRound, Users, WalletCards } from "lucide-react";
import { PoolNavCount } from "@/components/pool-nav-count";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { nameInitials } from "@/lib/profile-storage";

const menuItems = [
  { tab: "profile", title: "My Profile", description: "Edit your contact and flyer details", icon: UserRound, tone: "blue" },
  { tab: "pools", title: "My Pools & Trips", description: "View your travel plans", icon: Users, tone: "indigo" },
  { tab: "black", title: "FareCraft BLACK", description: "Check group perk eligibility", icon: Gem, tone: "gold" },
  { tab: "wallet", title: "Escrow Wallet", description: "Payment connection status", icon: WalletCards, tone: "green" },
  { tab: "locks", title: "Pending Escrow Locks", description: "Review payment setup status", icon: Clock3, tone: "sky" },
];

type Variant = "topbar" | "sidebar" | "public";

export function AccountMenu({ variant = "topbar" }: { variant?: Variant }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const displayName = String(user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? user?.email?.split("@")[0] ?? "Traveler");
  const email = user?.email ?? "";

  useEffect(() => {
    const client = createClient();
    if (!client) { setLoaded(true); return; }
    client.auth.getUser().then(({ data }) => { setUser(data.user); setLoaded(true); });
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoaded(true);
    });
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      subscription.unsubscribe();
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  async function signOut() {
    const client = createClient();
    if (client) await client.auth.signOut();
    setOpen(false);
    router.replace("/");
    router.refresh();
  }

  if (!user) {
    if (variant === "sidebar") return <div className="sidebar-auth-prompt"><strong>{loaded ? "Your account" : "Checking account…"}</strong><span>{isSupabaseConfigured ? "Sign in to manage your profile" : "Account sign-in needs setup"}</span><div><Link href="/auth?mode=login">Log in</Link><Link href="/auth?mode=signup">Sign up</Link></div></div>;
    if (variant === "public" || variant === "topbar") return <div className={`header-auth-links ${variant}`}><Link className="public-login-button" href="/auth?mode=login">Log in</Link><Link className="public-signup-button" href="/auth?mode=signup">Sign up <span aria-hidden="true">→</span></Link></div>;
  }

  return (
    <div className={`account-menu-root ${variant}`} ref={rootRef}>
      <button className={`account-trigger ${variant === "sidebar" ? "sidebar-account-trigger" : "top-account-trigger"}`} type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="account-initials">{nameInitials(displayName)}</span>
        {variant === "sidebar" && <span className="sidebar-account-copy"><strong>{displayName}</strong><small>Signed in</small></span>}
        <ChevronDown className={open ? "account-chevron rotated" : "account-chevron"} size={15} />
      </button>
      {open && <div className="account-popover" role="menu">
        <div className="account-popover-header"><span className="account-popover-avatar">{nameInitials(displayName)}</span><span><strong>{displayName}</strong><small>{email || "Supabase account"}</small></span>{user?.email_confirmed_at ? <BadgeCheck size={16} className="account-email-confirmed" /> : <UserRound size={16} className="account-profile-icon" />}</div>
        <div className="account-popover-caption">Account & travel workspace</div>
        <nav>{menuItems.map(({ tab, title, description, icon: Icon, tone }) => <Link role="menuitem" href={`/account?tab=${tab}`} className="account-menu-item" key={tab} onClick={() => setOpen(false)}><span className={`account-menu-icon ${tone}`}><Icon size={15} /></span><span className="account-menu-copy"><strong>{title}</strong><small>{description}</small></span>{tab === "pools" ? <PoolNavCount /> : tab === "wallet" || tab === "locks" ? <span className="account-menu-status">Preview</span> : null}</Link>)}</nav>
        <div className="account-popover-footer"><span>{user?.email_confirmed_at ? "Email confirmed by Supabase" : "Signed in · email confirmation pending"}</span><button type="button" onClick={signOut}><LogOut size={13} /> Sign out</button></div>
      </div>}
    </div>
  );
}
