import { PATHS } from "@/routes/paths";

export const NAV_ITEMS = [
  { path: PATHS.direct, label: "Direct" },
  { path: PATHS.compte, label: "Compte" },
  { path: PATHS.pipeline, label: "Pipeline" },
  { path: PATHS.fiabilite, label: "Fiabilité" },
  { path: PATHS.benchmarks, label: "Benchmarks" },
] as const;