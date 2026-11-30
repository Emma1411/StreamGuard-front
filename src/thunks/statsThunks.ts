import { createAsyncThunk } from "@reduxjs/toolkit";

import { getHealth, getStats } from "@/services/statsService";

export const loadStats = createAsyncThunk("stats/load", (_: void, { signal }) => getStats(signal));
export const loadHealth = createAsyncThunk("health/load", (_: void, { signal }) =>
  getHealth(signal),
);