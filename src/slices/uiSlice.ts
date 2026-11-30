import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { RuleName } from "@/interfaces";

export type RuleFilter = RuleName | "ALL";

export interface FrozenSnapshot {
  ids: string[];
  received: number; // compteur d'alertes reçues au moment du gel, pour « N nouvelles alertes »
}

interface UiState {
  filterRule: RuleFilter;
  minScore: number;
  selectedAlertId: string | null;
  frozen: FrozenSnapshot | null;
}

const initialState: UiState = {
  filterRule: "ALL",
  minScore: 0,
  selectedAlertId: null,
  frozen: null,
};

const slice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    ruleFilterSet(state, action: PayloadAction<RuleFilter>) {
      state.filterRule = action.payload;
    },
    minScoreSet(state, action: PayloadAction<number>) {
      state.minScore = Math.max(0, action.payload);
    },
    alertSelected(state, action: PayloadAction<string | null>) {
      state.selectedAlertId = action.payload;
    },
    streamFrozen(state, action: PayloadAction<FrozenSnapshot>) {
      state.frozen = action.payload;
    },
    streamResumed(state) {
      state.frozen = null;
    },
  },
});

export const { ruleFilterSet, minScoreSet, alertSelected, streamFrozen, streamResumed } =
  slice.actions;
export default slice.reducer;