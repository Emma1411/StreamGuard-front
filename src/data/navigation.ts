import { PATHS } from "@/routes/paths";

export const NAV_ITEMS = [
  { path: PATHS.direct, label: "Direct" },
  { path: PATHS.pipeline, label: "Pipeline" },
  { path: PATHS.fiabilite, label: "Fiabilité" },
  { path: PATHS.benchmarks, label: "Benchmarks" },
  { path: PATHS.rapports, label: "Rapports" },
] as const;