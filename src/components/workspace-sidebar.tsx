"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Building2, ChevronDown, Compass, Gift, Plane, Users } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { AccountMenu } from "@/components/account-menu";
import { createClient } from "@/lib/supabase/client";

type ActiveSection = "explore" | "pools" | "wallet" | "desk" | "perks" | "account";

const items = [
  { label: "Explore flights", icon: Compass, href: "/explore", key: "explore" },
  { label: "My pools", icon: Users, href: "/dashboard", key: "pools" },
  { label: "Group desk", icon: Building2, href: "/group-desk", key: "desk" },
  { label: "Split & pay", icon: ArrowUpDown, href: "/wallet", key: "wallet" },
  { label: "Perks & offers", icon: Gift, href: "/perks", key: "perks" },
];

function firstName(user: User | null) {
  const fullName = String(user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? user?.email?.split("@")[0] ?? "").trim();
  return fullName.split(/\s+/)[0] || "Your";
}

export function WorkspaceSidebar({ active }: { active: ActiveSection }) {
  const [user, setUser] = useState<User | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const givenName = firstName(user);

  useEffect(() => {
    const client = createClient();
    if (!client) return;
    client.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  return <aside className="sidebar">
    <Link className="brand-link" href="/dashboard" aria-label="FarePool dashboard">
      <div className="brand-lockup"><div className="brand-mark"><Plane size={17} strokeWidth={2.4} /></div><span>farepool<span className="brand-period">.</span></span></div>
    </Link>
    <button className="workspace-switcher" type="button" aria-label={collapsed ? "Expand workspace menu" : "Collapse workspace menu"} aria-expanded={!collapsed} aria-controls="workspace-sidebar-content" onClick={() => setCollapsed((value) => !value)}>
      <span className="workspace-avatar">{givenName.slice(0, 1).toUpperCase()}</span>
      <span className="workspace-copy"><strong>{givenName === "Your" ? "Your trips" : `${givenName}’s trips`}</strong><small>{user ? "Personal workspace" : "Guest workspace"}</small></span>
      <ChevronDown size={15} className={`muted-icon workspace-chevron${collapsed ? " is-collapsed" : ""}`} />
    </button>
    <div id="workspace-sidebar-content" className={`sidebar-expandable${collapsed ? " is-collapsed" : ""}`} aria-hidden={collapsed} inert={collapsed}>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {items.map(({ label, icon: Icon, href, key }) => {
          const selected = key === active;
          return <Link className={`nav-item${selected ? " active" : ""}`} href={href} key={label} aria-current={selected ? "page" : undefined}><Icon size={17} strokeWidth={1.8} /><span>{label}</span></Link>;
        })}
      </nav>
      <div className="side-divider" />
      <div className="nav-label">YOUR UPCOMING TRIP</div>
      <div className="upcoming-card">
        <div className="upcoming-route"><span>BOM</span><span className="route-dash" /><Plane size={13} /><span className="route-dash" /><span>DEL</span></div>
        <p>Winter break · 18 Dec</p>
        <div className="upcoming-progress"><span style={{ width: "70%" }} /></div>
        <div className="upcoming-foot"><span>Pool is growing</span><strong>14 joined</strong></div>
      </div>
    </div>
    <div className="sidebar-spacer" />
    <AccountMenu variant="sidebar" />
  </aside>;
}
