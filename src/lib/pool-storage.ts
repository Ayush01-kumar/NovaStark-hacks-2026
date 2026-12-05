export type CreatedPool = {
  id: string;
  origin: string;
  destination: string;
  date: string;
  timeFrom: string;
  timeTo: string;
  joined: number;
  goal: number;
  baggageKg: number;
  captain: string;
  createdAt: string;
};

const STORAGE_KEY = "farecraft:created-pools";
export const POOLS_UPDATED_EVENT = "farecraft:pools-updated";

export function readCreatedPools(): CreatedPool[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((pool): pool is CreatedPool => Boolean(
      pool && typeof pool === "object" &&
      typeof pool.id === "string" && typeof pool.origin === "string" &&
      typeof pool.destination === "string" && typeof pool.date === "string" &&
      typeof pool.timeFrom === "string" && typeof pool.timeTo === "string" &&
      typeof pool.joined === "number" && typeof pool.goal === "number" &&
      typeof pool.baggageKg === "number" && typeof pool.captain === "string" &&
      typeof pool.createdAt === "string"
    )) : [];
  } catch {
    return [];
  }
}

export function saveCreatedPool(pool: CreatedPool) {
  const pools = readCreatedPools().filter((existing) => existing.id !== pool.id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([pool, ...pools]));
  window.dispatchEvent(new Event(POOLS_UPDATED_EVENT));
}
