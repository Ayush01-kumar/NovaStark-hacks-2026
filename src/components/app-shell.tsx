import {
  Bell,
  Building2,
  Compass,
  CreditCard,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { AccountMenu } from "@/components/account-menu";
import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import { HelpAssistant } from "@/components/help-assistant";

type AppShellProps = {
  active: "explore" | "pools" | "wallet" | "desk" | "perks" | "account";
  breadcrumb: string;
  children: React.ReactNode;
};

export function AppShell({ active, breadcrumb, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <WorkspaceSidebar active={active} />
      <HelpAssistant />
      <main className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>{active === "explore" ? "Explore flights" : active === "wallet" ? "Split & pay" : active === "desk" ? "Group desk" : active === "perks" ? "Perks & offers" : active === "account" ? "Account" : "My pools"}</span><span className="breadcrumb-slash">/</span><strong>{breadcrumb}</strong></div>
          <div className="topbar-actions"><div className="demo-pill"><span /> PREVIEW</div><button className="icon-button" aria-label="Notifications"><Bell size={17} /><i /></button><AccountMenu /></div>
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
