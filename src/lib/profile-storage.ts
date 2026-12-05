export type FlyerProfile = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  birthDate: string;
  nationality: string;
  city: string;
  state: string;
  preferences: { baggage: boolean; cab: boolean; escrow: boolean };
};

const STORAGE_KEY = "farecraft:flyer-profile";
export const PROFILE_UPDATED_EVENT = "farecraft:profile-updated";
export const DEFAULT_PROFILE: FlyerProfile = { name: "Ayush Rajput", email: "", phone: "", gender: "", birthDate: "", nationality: "India", city: "", state: "", preferences: { baggage: true, cab: true, escrow: true } };

export function readFlyerProfile(): FlyerProfile {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<FlyerProfile> | null;
    return {
      name: typeof value?.name === "string" && value.name.trim() ? value.name : DEFAULT_PROFILE.name,
      email: typeof value?.email === "string" ? value.email : DEFAULT_PROFILE.email,
      phone: typeof value?.phone === "string" ? value.phone : DEFAULT_PROFILE.phone,
      gender: typeof value?.gender === "string" ? value.gender : DEFAULT_PROFILE.gender,
      birthDate: typeof value?.birthDate === "string" ? value.birthDate : DEFAULT_PROFILE.birthDate,
      nationality: typeof value?.nationality === "string" ? value.nationality : DEFAULT_PROFILE.nationality,
      city: typeof value?.city === "string" ? value.city : DEFAULT_PROFILE.city,
      state: typeof value?.state === "string" ? value.state : DEFAULT_PROFILE.state,
      preferences: {
        baggage: typeof value?.preferences?.baggage === "boolean" ? value.preferences.baggage : DEFAULT_PROFILE.preferences.baggage,
        cab: typeof value?.preferences?.cab === "boolean" ? value.preferences.cab : DEFAULT_PROFILE.preferences.cab,
        escrow: typeof value?.preferences?.escrow === "boolean" ? value.preferences.escrow : DEFAULT_PROFILE.preferences.escrow,
      },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveFlyerProfile(profile: FlyerProfile) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

export function nameInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "AR";
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? parts[0][0]}`.toUpperCase();
}
