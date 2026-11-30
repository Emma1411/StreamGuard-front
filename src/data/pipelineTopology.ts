// valeurs réelles de core/config/topics.py côté backend
export const TOPICS = {
  raw: { name: "transactions.raw", partitions: 6, retention: "3 jours" },
  valid: { name: "transactions.valid", partitions: 6, retention: "3 jours" },
  dlq: { name: "transactions.dlq", partitions: 1, retention: "14 jours" },
  profile: { name: "account.profile", partitions: 6, retention: "compactée" },
  alerts: { name: "alerts", partitions: 3, retention: "14 jours" },
} as const;

export const PIPELINE_FACTS = {
  commitSeconds: 0.5,
  graceSeconds: 30,
  activeRules: 4,
} as const;