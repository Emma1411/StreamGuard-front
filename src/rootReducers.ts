import { combineReducers } from "@reduxjs/toolkit";

import accountReducer from "@/slices/accountSlice";
import alertsReducer from "@/slices/alertsSlice";
import benchmarksReducer from "@/slices/benchmarksSlice";
import statsReducer from "@/slices/statsSlice";
import uiReducer from "@/slices/uiSlice";

const rootReducer = combineReducers({
  account: accountReducer,
  alerts: alertsReducer,
  benchmarks: benchmarksReducer,
  stats: statsReducer,
  ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;