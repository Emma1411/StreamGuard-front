import { useCallback, useEffect, useState } from "react";

import { loadReports } from "@/thunks/reportsThunks";

import { useAppDispatch, useAppSelector } from "./redux";

export function useReports(limit = 30) {
  const dispatch = useAppDispatch();
  const { reports, status, error } = useAppSelector((state) => state.reports);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const request = dispatch(loadReports(limit));
    return () => request.abort();
  }, [dispatch, limit, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  return { reports, status, error, reload };
}