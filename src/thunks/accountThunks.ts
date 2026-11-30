import { createAsyncThunk } from "@reduxjs/toolkit";

import { getAccountAlerts, getProfile } from "@/services/accountsService";

export const loadAccount = createAsyncThunk(
  "account/load",
  async (accountId: string, { signal }) => {
    const [profile, alerts] = await Promise.all([
      getProfile(accountId, signal),
      getAccountAlerts(accountId, 50, signal),
    ]);
    return { accountId, profile, alerts };
  },
);