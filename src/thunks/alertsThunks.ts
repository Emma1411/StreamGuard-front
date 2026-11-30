import { createAsyncThunk } from "@reduxjs/toolkit";

import { RECENT_ALERTS_LIMIT } from "@/data/settings";
import { getRecentAlerts } from "@/services/alertsService";
import { streamFrozen, streamResumed } from "@/slices/uiSlice";
import type { AppThunk } from "@/store";

// comble les trous après une (re)connexion
export const backfillAlerts = createAsyncThunk("alerts/backfill", (_: void, { signal }) =>
  getRecentAlerts(RECENT_ALERTS_LIMIT, signal),
);

// « Figer le flux » : mémorise les alertes visibles ; les nouvelles continuent d'arriver dans le store
export const toggleFreeze = (): AppThunk => (dispatch, getState) => {
  const { ui, alerts } = getState();
  if (ui.frozen) {
    dispatch(streamResumed());
  } else {
    dispatch(streamFrozen({ ids: [...alerts.ids], received: alerts.received }));
  }
};