import { ArrowRight, Plane } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PerksOffers } from "@/components/perks-offers";

export default function PerksPage() {
  return (
    <AppShell active="perks" breadcrumb="Pool benefits">
      <div className="command-room-page">
        <div className="command-room-header">
          <div>
            <div className="eyebrow">YOUR TRAVEL, TOGETHER</div>
            <h1>Perks <span>& offers</span></h1>
            <p>See what your group can plan for and what still needs airline or partner confirmation.</p>
          </div>
          <div className="command-header-actions"><span className="route-chip"><Plane size={13} /> BOM <ArrowRight size={12} /> DEL</span><span className="date-chip">18 DEC 2026</span></div>
        </div>
        <PerksOffers />
      </div>
    </AppShell>
  );
}
