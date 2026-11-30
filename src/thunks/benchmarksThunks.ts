import { createAsyncThunk } from "@reduxjs/toolkit";

import { getBenchmarks } from "@/services/benchmarksService";

export const loadBenchmarks = createAsyncThunk("benchmarks/load", (_: void, { signal }) =>
  getBenchmarks(signal),
);