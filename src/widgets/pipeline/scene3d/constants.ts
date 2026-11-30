import type { RuleName } from "@/interfaces";

export type NodeId = "raw" | "validator" | "valid" | "detector" | "alerts" | "dlq";

// Coordonnées de la maquette (unités arbitraires). X = sens du flux, Z = répartition des partitions.
export const LAYOUT = {
  raw: { x0: -12.5, x1: -6.7, lanes: 6, spacing: 0.8 },
  validator: { x: -5.9, depth: 1.4, radius: 3.1 },
  valid: { x0: -5.2, x1: 3.6, lanes: 6, spacing: 0.8 },
  detector: { x: 5.0, width: 2.8, height: 3.6, depth: 5.2 },
  alerts: { x0: 6.4, x1: 12, lanes: 3, spacing: 1.3 },
  dlq: { x: -5.9, yTop: -2.7, yBottom: -4.5 },
  floorY: -5.6,
  fitWidth: 27,
  fitHeight: 10,
} as const;

// zones où les particules ralentissent quand le lag dépasse son plancher (effet « bouchon »)
export const QUEUE_ZONES = {
  validator: { from: -10.8, to: -6.7 },
  detector: { from: -0.4, to: 3.6 },
} as const;

export const CAMERA = {
  fov: 35,
  elevation: 0.38, // radians (≈ 22°)
  baseYaw: -0.42, // la scène est tournée d'environ 24° pour voir la porte hexagonale en perspective
  parallaxYaw: 0.12,
  parallaxPitch: 0.05,
} as const;

export const COLORS = {
  primary: 0x2563eb,
  primaryDeep: 0x0b3fd1,
  cyan: 0x22d3ee,
  validated: 0x0e9aa7,
  soft: 0xdbe7ff,
  lane: 0x9db8f5,
  grid: 0xcfdcf3,
  gridFine: 0xe3ebfa,
  warn: 0xd97706,
  warnSoft: 0xfdf0d9,
  danger: 0xb91c1c,
} as const;

// mêmes teintes que les jetons --rule-* de index.css
export const RULE_HEX: Record<RuleName, number> = {
  VELOCITY: 0x2563eb,
  AMOUNT_OUTLIER: 0x0e8f9c,
  IMPOSSIBLE_TRAVEL: 0x4f46e5,
  CARD_TESTING: 0x7c6cf0,
  ML_SCORE: 0x0d9f7a,
};

export const RULE_ORDER: RuleName[] = [
  "VELOCITY",
  "AMOUNT_OUTLIER",
  "IMPOSSIBLE_TRAVEL",
  "CARD_TESTING",
  "ML_SCORE",
];

export const laneZ = (index: number, lanes: number, spacing: number): number =>
  (index - (lanes - 1) / 2) * spacing;