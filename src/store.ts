import { configureStore, type ThunkAction, type UnknownAction } from "@reduxjs/toolkit";

import rootReducer, { type RootState } from "./rootReducers";

export const store = configureStore({ reducer: rootReducer });

export type { RootState };
export type AppDispatch = typeof store.dispatch;
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;