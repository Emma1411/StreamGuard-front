import { createSlice } from "@reduxjs/toolkit";

import type { BenchFile } from "@/interfaces";
import { loadBenchmarks } from "@/thunks/benchmarksThunks";

interface BenchmarksState {
  files: BenchFile[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: BenchmarksState = { files: [], status: "idle", error: null };

const slice = createSlice({
  name: "benchmarks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadBenchmarks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadBenchmarks.fulfilled, (state, action) => {
        state.files = action.payload.results;
        state.status = "succeeded";
      })
      .addCase(loadBenchmarks.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = "failed";
        state.error = action.error.message ?? "Erreur inconnue";
      });
  },
});

export default slice.reducer;