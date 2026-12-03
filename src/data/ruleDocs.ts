import type { RuleName } from "@/interfaces";

export interface RuleDoc {
  summary: string;
  params: string[];
  score: string;
}

export const RULE_DOCS_SOURCE = "detector/config/rules.yaml";

export const RULE_DOCS: Record<RuleName, RuleDoc> = {
  VELOCITY: {
    summary: "Trop de transactions sur un même compte dans une fenêtre courte. Une seule alerte par rafale, au franchissement du seuil.",
    params: ["seuil : plus de 5 transactions", "fenêtre : 60 s, en temps d'événement"],
    score: "nombre de transactions ÷ seuil",
  },
  AMOUNT_OUTLIER: {
    summary: "Montant très éloigné de l'historique du compte. Le calcul porte sur le logarithme du montant (moyenne et variance incrémentales, algorithme de Welford).",
    params: ["seuil : 4 écarts-types", "historique minimal : 20 transactions", "montant minimal : 100 $"],
    score: "nombre d'écarts-types au-dessus de la moyenne",
  },
  IMPOSSIBLE_TRAVEL: {
    summary: "Distance de Haversine entre les deux derniers commerçants du compte, divisée par le temps écoulé.",
    params: ["vitesse maximale : 900 km/h", "distance minimale : 100 km"],
    score: "vitesse observée ÷ vitesse maximale",
  },
  CARD_TESTING: {
    summary: "Plusieurs micro-transactions suivies d'un achat important : l'alerte porte sur le gros achat.",
    params: ["au moins 3 micro-transactions de 5 $ ou moins", "fenêtre : 300 s", "achat final : 100 $ ou plus"],
    score: "nombre de micro-transactions ÷ minimum",
  },
  ML_SCORE: {
    summary: "Probabilité de fraude estimée par une régression logistique entraînée hors ligne (séparation temporelle). Désactivée par défaut.",
    params: ["seuil choisi sur la validation", "activée avec rules.ml.yaml"],
    score: "probabilité estimée, entre 0 et 1",
  },
};