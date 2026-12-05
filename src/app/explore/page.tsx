import { AppShell } from "@/components/app-shell";
import { ExploreFlights } from "@/components/explore-flights";

type ExplorePageProps = {
  searchParams: Promise<{ origin?: string | string[]; destination?: string | string[]; date?: string | string[]; timeFrom?: string | string[]; timeTo?: string | string[] }>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const airportCodes = new Set(["PAT", "DEL", "BOM", "PNQ", "BLR"]);
  const originParam = first(params.origin);
  const destinationParam = first(params.destination);
  const dateParam = first(params.date);
  const timeFromParam = first(params.timeFrom);
  const timeToParam = first(params.timeTo);
  const validTime = (value?: string) => value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : "00:00";
  const hasSearch = Boolean(originParam || destinationParam || dateParam || timeFromParam || timeToParam);
  const initialSearch = hasSearch ? {
    origin: originParam && airportCodes.has(originParam) ? originParam : "BOM",
    destination: destinationParam && airportCodes.has(destinationParam) ? destinationParam : "DEL",
    date: dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : "2026-12-18",
    timeFrom: validTime(timeFromParam),
    timeTo: validTime(timeToParam),
  } : undefined;

  return (
    <AppShell active="explore" breadcrumb="Flight & pool search">
      <ExploreFlights initialSearch={initialSearch} />
    </AppShell>
  );
}
