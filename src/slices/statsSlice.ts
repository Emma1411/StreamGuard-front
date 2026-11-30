import { createSlice } from "@reduxjs/toolkit";

import { STATS_HISTORY } from "@/data/settings";
import type { Health, Stats } from "@/interfaces";
import { loadHealth, loadStats } from "@/thunks/statsThunks";

export interface HistoryPoint {
  t: number;
  validatorLag: number | null;
  detectorLag: number | null;
  validatorRate: number | null;
  detectorRate: number | null;
}

interface StatsState {
  stats: Stats | null;
  health: Health | null;
  error: string | null;
  history: HistoryPoint[]; // un point toutes les 2 s, pour les courbes de la page Pipeline
}

const initialState: StatsState = { stats: null, health: null, error: null, history: [] };

const slice = createSlice({
  name: "stats",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadStats.fulfilled, (state, action) => {
        const stats = action.payload;
        state.stats = stats;
        state.error = null;
        state.history.push({
          t: Date.now(),
          validatorLag: stats.pipeline.validator?.lag ?? null,
          detectorLag: stats.pipeline.detector?.lag ?? null,
          validatorRate: stats.pipeline.validator?.rate_msg_s ?? null,
          detectorRate: stats.pipeline.detector?.rate_msg_s ?? null,
        });
        if (state.history.length > STATS_HISTORY) state.history.shift();
      })
      .addCase(loadStats.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.error = action.error.message ?? "API injoignable";
      })
      .addCase(loadHealth.fulfilled, (state, action) => {
        state.health = action.payload;
      });
  },
});

export default slice.reducer;