import { useEffect, useState } from "react";

const STORAGE_KEY = "pikagestion-owner-profile";
const PROFILE_EVENT = "pikagestion:owner-profile-updated";

export interface OwnerProfile {
  name: string;
  company: string;
}

export const defaultOwnerProfile: OwnerProfile = {
  name: "Mayerly Henao",
  company: "Pikafashion Group S.A.S.",
};

export function getOwnerProfile(): OwnerProfile {
  try {
    const savedProfile = localStorage.getItem(STORAGE_KEY);
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile) as Partial<OwnerProfile>;
      return {
        name: parsed.name?.trim() || defaultOwnerProfile.name,
        company: parsed.company?.trim() || defaultOwnerProfile.company,
      };
    }
  } catch {
    // Usa los datos proporcionados del propietario si el almacenamiento del navegador no está disponible.
  }

  return defaultOwnerProfile;
}

export function saveOwnerProfile(profile: OwnerProfile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(PROFILE_EVENT));
}

export function useOwnerProfile() {
  const [profile, setProfile] = useState<OwnerProfile>(getOwnerProfile);

  useEffect(() => {
    const refreshProfile = () => setProfile(getOwnerProfile());
    window.addEventListener(PROFILE_EVENT, refreshProfile);
    window.addEventListener("storage", refreshProfile);
    return () => {
      window.removeEventListener(PROFILE_EVENT, refreshProfile);
      window.removeEventListener("storage", refreshProfile);
    };
  }, []);

  return profile;
}
