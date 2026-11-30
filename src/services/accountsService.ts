import type { Alert, Profile } from "@/interfaces";

import { ApiError, getJson } from "./apiClient";

export async function getProfile(accountId: string, signal?: AbortSignal): Promise<Profile | null> {
  try {
    return await getJson<Profile>(`/accounts/${encodeURIComponent(accountId)}/profile`, signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null; // compte inconnu ou profil pas encore publié
    throw error;
  }
}

export const getAccountAlerts = (accountId: string, limit = 50, signal?: AbortSignal) =>
  getJson<Alert[]>(`/accounts/${encodeURIComponent(accountId)}/alerts?limit=${limit}`, signal);