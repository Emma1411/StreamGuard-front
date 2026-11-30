import { useCallback, useEffect, useState } from "react";

import { loadBenchmarks } from "@/thunks/benchmarksThunks";

import { useAppDispatch, useAppSelector } from "./redux";

export function useBenchmarksData() {
  const dispatch = useAppDispatch();
  const { files, status, error } = useAppSelector((state) => state.benchmarks);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const request = dispatch(loadBenchmarks());
    return () => request.abort();
  }, [dispatch, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  return { files, status, error, reload };
}