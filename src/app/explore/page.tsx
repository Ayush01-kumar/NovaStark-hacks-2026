import { AppShell } from "@/components/app-shell";
import { ExploreFlights } from "@/components/explore-flights";

type ExplorePageProps = {
  searchParams: Promise<{ origin?: string | string[]; destination?: string | string[]; date?: string | string[]; timeWindow?: string | string[] }>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const airportCodes = new Set(["PAT", "DEL", "BOM", "PNQ", "BLR"]);
  const timeWindows = new Set(["Any time", "Morning", "Afternoon", "Evening"]);
  const originParam = first(params.origin);
  const destinationParam = first(params.destination);
  const dateParam = first(params.date);
  const timeParam = first(params.timeWindow);
  const hasSearch = Boolean(originParam || destinationParam || dateParam || timeParam);
  const initialSearch = hasSearch ? {
    origin: originParam && airportCodes.has(originParam) ? originParam : "BOM",
    destination: destinationParam && airportCodes.has(destinationParam) ? destinationParam : "DEL",
    date: dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : "2026-12-18",
    timeWindow: timeParam && timeWindows.has(timeParam) ? timeParam as "Any time" | "Morning" | "Afternoon" | "Evening" : "Any time" as const,
  } : undefined;

  return (
    <AppShell active="explore" breadcrumb="Flight & pool search">
      <ExploreFlights initialSearch={initialSearch} />
    </AppShell>
  );
}
