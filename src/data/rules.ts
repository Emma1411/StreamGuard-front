import type { RuleName } from "@/interfaces";

export const RULES: RuleName[] = [
  "VELOCITY",
  "AMOUNT_OUTLIER",
  "IMPOSSIBLE_TRAVEL",
  "CARD_TESTING",
  "ML_SCORE",
];

export const RULE_LABEL: Record<RuleName, string> = {
  VELOCITY: "Vélocité",
  AMOUNT_OUTLIER: "Montant anormal",
  IMPOSSIBLE_TRAVEL: "Voyage impossible",
  CARD_TESTING: "Card testing",
  ML_SCORE: "Score ML",
};

// variables CSS définies dans index.css
export const RULE_COLOR: Record<RuleName, { fg: string; bg: string }> = {
  VELOCITY: { fg: "var(--rule-velocity)", bg: "var(--rule-velocity-soft)" },
  AMOUNT_OUTLIER: { fg: "var(--rule-amount)", bg: "var(--rule-amount-soft)" },
  IMPOSSIBLE_TRAVEL: { fg: "var(--rule-travel)", bg: "var(--rule-travel-soft)" },
  CARD_TESTING: { fg: "var(--rule-card)", bg: "var(--rule-card-soft)" },
  ML_SCORE: { fg: "var(--rule-ml)", bg: "var(--rule-ml-soft)" },
};