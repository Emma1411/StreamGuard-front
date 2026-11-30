import { useEffect, useState } from "react";

import type { Profile } from "@/interfaces";
import { getProfile } from "@/services/accountsService";

interface ProfileState {
  profile: Profile | null; // null + status "ready" = compte inconnu ou profil pas encore publié
  status: "idle" | "loading" | "ready" | "error";
}

export function useProfile(accountId: string | null): ProfileState {
  const [state, setState] = useState<ProfileState>({ profile: null, status: "idle" });

  useEffect(() => {
    if (!accountId) {
      setState({ profile: null, status: "idle" });
      return;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, status: "loading" }));
    getProfile(accountId, controller.signal)
      .then((profile) => setState({ profile, status: "ready" }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ profile: null, status: "error" });
      });
    return () => controller.abort();
  }, [accountId]);

  return state;
}