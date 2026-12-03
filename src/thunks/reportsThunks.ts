import { createAsyncThunk } from "@reduxjs/toolkit";

import { getReports } from "@/services/reportsService";

export const loadReports = createAsyncThunk("reports/load", (limit: number, { signal }) =>
  getReports(limit, signal),
);