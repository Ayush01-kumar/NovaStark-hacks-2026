import {
  ArrowUpDown,
  ArrowUpRight,
  Bell,
  Building2,
  ChevronDown,
  CircleHelp,
  Compass,
  CreditCard,
  Gift,
  Plane,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { PoolNavCount } from "@/components/pool-nav-count";

type AppShellProps = {
  active: "explore" | "pools" | "wallet" | "desk" | "perks";
  breadcrumb: string;
  children: React.ReactNode;
};

function BrandMark() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><Plane size={17} strokeWidth={2.4} /></div>
      <span>farepool<span className="brand-period">.</span></span>
    </div>
  );
}

function Sidebar({ active }: { active: AppShellProps["active"] }) {
  const items = [
    { label: "Explore flights", icon: Compass, href: "/explore", key: "explore" },
    { label: "My pools", icon: Users, href: "/dashboard", key: "pools" },
    { label: "Group desk", icon: Building2, href: "/group-desk", key: "desk" },
    { label: "Split & pay", icon: ArrowUpDown, href: "/wallet", key: "wallet" },
    { label: "Perks & offers", icon: Gift, href: "/perks", key: "perks" },
  ];

  return (
    <aside className="sidebar">
      <Link className="brand-link" href="/dashboard" aria-label="FarePool dashboard"><BrandMark /></Link>
      <div className="workspace-switcher">
        <div className="workspace-avatar">A</div>
        <div className="workspace-copy"><strong>Ayush’s trips</strong><span>Personal workspace</span></div>
        <ChevronDown size={15} className="muted-icon" />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {items.map(({ label, icon: Icon, href, key }) => {
          const selected = key === active;
          return (
            <Link className={`nav-item${selected ? " active" : ""}`} href={href} key={label} aria-current={selected ? "page" : undefined}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{key === "pools" && <PoolNavCount />}
            </Link>
          );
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
      <div className="sidebar-spacer" />
      <div className="help-card"><div className="help-icon"><CircleHelp size={16} /></div><div><strong>Need a hand?</strong><span>Visit our help center</span></div><ArrowUpRight size={14} className="muted-icon" /></div>
      <div className="profile-row"><div className="profile-avatar">AR</div><div className="profile-copy"><strong>Ayush Rajput</strong><span>Traveler</span></div><button className="icon-button small" aria-label="Profile options"><ChevronDown size={15} /></button></div>
    </aside>
  );
}

export function AppShell({ active, breadcrumb, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar active={active} />
      <main className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>{active === "explore" ? "Explore flights" : active === "wallet" ? "Split & pay" : active === "desk" ? "Group desk" : active === "perks" ? "Perks & offers" : "My pools"}</span><span className="breadcrumb-slash">/</span><strong>{breadcrumb}</strong></div>
          <div className="topbar-actions"><div className="demo-pill"><span /> PREVIEW</div><button className="icon-button" aria-label="Notifications"><Bell size={17} /><i /></button><div className="top-avatar">AR</div></div>
        </header>
        <div className="dashboard-content">{children}<footer className="dashboard-footer"><span>FarePool · Preview environment</span><span><Compass size={13} /> Live provider connections are required for booking</span><span>© 2026 FarePool</span></footer></div>
        <SiteFooter />
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <Link href="/explore" className={active === "explore" ? "mobile-active" : ""}><Compass size={18} /><span>Explore</span></Link>
        <Link href="/dashboard" className={active === "pools" ? "mobile-active" : ""}><Users size={18} /><span>My pools</span></Link>
        <Link href="/group-desk" className={active === "desk" ? "mobile-active" : ""}><Building2 size={18} /><span>Group desk</span></Link>
        <Link href="/wallet" className={active === "wallet" ? "mobile-active" : ""}><Wallet size={18} /><span>Wallet</span></Link>
        <Link href="/perks" className={active === "perks" ? "mobile-active" : ""}><CreditCard size={18} /><span>Perks</span></Link>
      </nav>
    </div>
  );
}
