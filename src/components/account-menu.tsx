"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Clock3, Gem, UserRound, Users, WalletCards } from "lucide-react";
import { DEFAULT_PROFILE, nameInitials, PROFILE_UPDATED_EVENT, readFlyerProfile, type FlyerProfile } from "@/lib/profile-storage";
import { PoolNavCount } from "@/components/pool-nav-count";

const menuItems = [
  { tab: "profile", title: "My Profile", description: "Edit your contact and flyer details", icon: UserRound, tone: "blue" },
  { tab: "pools", title: "My Pools & Trips", description: "View pools saved in this browser", icon: Users, tone: "indigo" },
  { tab: "black", title: "FareCraft BLACK", description: "Check group perk eligibility", icon: Gem, tone: "gold" },
  { tab: "wallet", title: "Escrow Wallet", description: "Payment connection status", icon: WalletCards, tone: "green" },
  { tab: "locks", title: "Pending Escrow Locks", description: "Review payment setup status", icon: Clock3, tone: "sky" },
];

export function AccountMenu({ variant = "topbar" }: { variant?: "topbar" | "sidebar" }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [profile, setProfile] = useState<FlyerProfile>(DEFAULT_PROFILE);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setProfile(readFlyerProfile());
    update();
    window.addEventListener("storage", update);
    window.addEventListener(PROFILE_UPDATED_EVENT, update);
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener(PROFILE_UPDATED_EVENT, update);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className={`account-menu-root ${variant}`} ref={rootRef}>
      <button className={`account-trigger ${variant === "sidebar" ? "sidebar-account-trigger" : "top-account-trigger"}`} type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="account-initials">{nameInitials(profile.name)}</span>
        {variant === "sidebar" && <span className="sidebar-account-copy"><strong>{profile.name}</strong><small>Traveler profile</small></span>}
        <ChevronDown className={open ? "account-chevron rotated" : "account-chevron"} size={15} />
      </button>
      {open && <div className="account-popover" role="menu">
        <div className="account-popover-header"><span className="account-popover-avatar">{nameInitials(profile.name)}</span><span><strong>{profile.name}</strong><small>{profile.email || "Personal traveler profile"}</small></span><UserRound size={16} className="account-profile-icon" /></div>
        <div className="account-popover-caption">Account & travel workspace</div>
        <nav>{menuItems.map(({ tab, title, description, icon: Icon, tone }) => <Link role="menuitem" href={`/account?tab=${tab}`} className="account-menu-item" key={tab} onClick={() => setOpen(false)}><span className={`account-menu-icon ${tone}`}><Icon size={15} /></span><span className="account-menu-copy"><strong>{title}</strong><small>{description}</small></span>{tab === "pools" ? <PoolNavCount /> : tab === "wallet" || tab === "locks" ? <span className="account-menu-status">Preview</span> : null}</Link>)}</nav>
        <div className="account-popover-footer">Profile details are saved in this browser.</div>
      </div>}
    </div>
  );
}
