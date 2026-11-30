import type { Alert } from "@/interfaces";

import { fmtDec } from "./format";

export const alertLatencyMs = (alert: Alert): number =>
  Math.max(0, Date.parse(alert.detected_at) - Date.parse(alert.produced_at));

export const isHighScore = (alert: Alert): boolean => alert.score >= 10;

// le score de chaque règle a sa propre échelle (voir detector/rules/)
export function scoreHint(alert: Alert): string {
  switch (alert.rule) {
    case "VELOCITY":
    case "IMPOSSIBLE_TRAVEL":
    case "CARD_TESTING":
      // score = mesure / seuil
      return `${fmtDec(alert.score * 100 - 100, 0)} % au-dessus du seuil`;
    case "AMOUNT_OUTLIER":
      return `${fmtDec(alert.score, 1)} écarts-types du profil`;
    case "ML_SCORE":
      return "probabilité de fraude estimée par le modèle";
  }
}

export interface AmountDeviation {
  amount: number;
  z: number;
  typical: number;
}

const AMOUNT_RE = /montant ([\d.]+) \$ à ([\d.]+) écarts-types du profil \(typique ≈ ([\d.]+) \$\)/;

// la raison d'une alerte de montant contient les trois valeurs
export function parseAmountReason(reason: string): AmountDeviation | null {
  const match = AMOUNT_RE.exec(reason);
  return match ? { amount: Number(match[1]), z: Number(match[2]), typical: Number(match[3]) } : null;
}