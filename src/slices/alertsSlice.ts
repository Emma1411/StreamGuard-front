import {
  createEntityAdapter,
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { MAX_ALERTS } from "@/data/settings";
import type { Alert, ConnectionStatus, RuleName } from "@/interfaces";
import type { RootState } from "@/rootReducers";
import { backfillAlerts } from "@/thunks/alertsThunks";

const adapter = createEntityAdapter<Alert, string>({
  selectId: (alert) => alert.alert_id,
  sortComparer: (a, b) => b.detected_at.localeCompare(a.detected_at), // plus récentes d'abord
});

const initialState = adapter.getInitialState({
  status: "connecting" as ConnectionStatus,
  received: 0, // alertes reçues en direct depuis l'ouverture de la page
  byRule: {} as Partial<Record<RuleName, number>>,
});

type AlertsState = typeof initialState;

// déduplication par alert_id ; l'historique (backfill) n'est pas compté comme « reçu »
function merge(state: AlertsState, alerts: Alert[], live: boolean): void {
  const fresh = new Map<string, Alert>();
  for (const alert of alerts) {
    if (!state.entities[alert.alert_id]) fresh.set(alert.alert_id, alert);
  }
  if (fresh.size === 0) return;

  if (live) {
    for (const alert of fresh.values()) {
      state.received += 1;
      state.byRule[alert.rule] = (state.byRule[alert.rule] ?? 0) + 1;
    }
  }
  adapter.addMany(state, Array.from(fresh.values()));
  if (state.ids.length > MAX_ALERTS) {
    adapter.removeMany(state, state.ids.slice(MAX_ALERTS));
  }
}

const slice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    statusChanged(state, action: PayloadAction<ConnectionStatus>) {
      state.status = action.payload;
    },
    alertsReceived(state, action: PayloadAction<{ alerts: Alert[]; live: boolean }>) {
      merge(state, action.payload.alerts, action.payload.live);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(backfillAlerts.fulfilled, (state, action) => {
      merge(state, action.payload, false);
    });
  },
});

export const { statusChanged, alertsReceived } = slice.actions;
export default slice.reducer;

const selectors = adapter.getSelectors((state: RootState) => state.alerts);
export const selectAllAlerts = selectors.selectAll;
export const selectAlertEntities = selectors.selectEntities;

export const selectVisibleAlerts = createSelector(
  [
    selectAllAlerts,
    selectAlertEntities,
    (state: RootState) => state.ui.frozen,
    (state: RootState) => state.ui.filterRule,
    (state: RootState) => state.ui.minScore,
  ],
  (all, entities, frozen, rule, minScore) => {
    const base = frozen
      ? frozen.ids.map((id) => entities[id]).filter((a): a is Alert => a !== undefined)
      : all;
    return base.filter((a) => (rule === "ALL" || a.rule === rule) && a.score >= minScore);
  },
);

// compteurs des puces de filtre : « Toutes 200 », « Vélocité 48 »…
export const selectRuleCounts = createSelector([selectAllAlerts], (alerts) => {
  const counts: Record<string, number> = { ALL: alerts.length };
  for (const alert of alerts) counts[alert.rule] = (counts[alert.rule] ?? 0) + 1;
  return counts;
});

export const selectSelectedAlert = (state: RootState): Alert | undefined =>
  state.ui.selectedAlertId ? state.alerts.entities[state.ui.selectedAlertId] : undefined;

export const selectPendingCount = (state: RootState): number =>
  state.ui.frozen ? state.alerts.received - state.ui.frozen.received : 0;