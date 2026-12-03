import { createSlice } from "@reduxjs/toolkit";

import type { DailyReport } from "@/interfaces";
import { loadReports } from "@/thunks/reportsThunks";

interface ReportsState {
  reports: DailyReport[]; 
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ReportsState = { reports: [], status: "idle", error: null };

const slice = createSlice({
  name: "reports",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadReports.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadReports.fulfilled, (state, action) => {
        state.reports = action.payload.reports;
        state.status = "succeeded";
      })
      .addCase(loadReports.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = "failed";
        state.error = action.error.message ?? "Erreur inconnue";
      });
  },
});

export default slice.reducer;