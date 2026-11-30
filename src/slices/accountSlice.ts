import { createSlice } from "@reduxjs/toolkit";

import type { Alert, Profile } from "@/interfaces";
import { loadAccount } from "@/thunks/accountThunks";

interface AccountState {
  accountId: string | null;
  profile: Profile | null; // null + status "succeeded" = compte inconnu ou profil pas encore publié
  alerts: Alert[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: AccountState = {
  accountId: null,
  profile: null,
  alerts: [],
  status: "idle",
  error: null,
};

const slice = createSlice({
  name: "account",
  initialState,
  reducers: {
    accountCleared: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAccount.pending, (state, action) => {
        state.accountId = action.meta.arg;
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadAccount.fulfilled, (state, action) => {
        if (state.accountId !== action.payload.accountId) return; // réponse d'une recherche périmée
        state.profile = action.payload.profile;
        state.alerts = action.payload.alerts;
        state.status = "succeeded";
      })
      .addCase(loadAccount.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = "failed";
        state.error = action.error.message ?? "Erreur inconnue";
      });
  },
});

export const { accountCleared } = slice.actions;
export default slice.reducer;