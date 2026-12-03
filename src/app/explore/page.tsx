import { AppShell } from "@/components/app-shell";
import { ExploreFlights } from "@/components/explore-flights";

export default function ExplorePage() {
  return (
    <AppShell active="explore" breadcrumb="Flight & pool search">
      <ExploreFlights />
    </AppShell>
  );
}
