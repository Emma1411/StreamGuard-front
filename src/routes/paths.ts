export const PATHS = {
  direct: "/direct",
  compte: "/direct/compte", 
  pipeline: "/pipeline",
  fiabilite: "/fiabilite",
  benchmarks: "/benchmarks",
  rapports: "/rapports",
} as const;

export const comptePath = (accountId?: string): string =>
  accountId ? `${PATHS.compte}/${encodeURIComponent(accountId)}` : PATHS.compte;