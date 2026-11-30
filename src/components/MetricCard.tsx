import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

import { Card } from "./Card";
import styles from "./MetricCard.module.css";
import { Tooltip } from "./Tooltip";

interface Props {
  label: string;
  value: string;
  unit?: string;
  icon?: ReactNode;
  tag?: ReactNode;
  info?: ReactNode;
  detail?: ReactNode;
  note?: ReactNode;
  progress?: number; // 0 à 1
  tone?: "primary" | "teal" | "danger";
  size?: "md" | "sm";
  emphasis?: "danger";
}

export function MetricCard({
  label,
  value,
  unit,
  icon,
  tag,
  info,
  detail,
  note,
  progress,
  tone = "primary",
  size = "md",
  emphasis,
}: Props) {
  return (
    <Card
      className={styles.card}
      padded={false}
      tone={emphasis === "danger" ? "danger" : "default"}
    >
      <div className={styles.body}>
        <div className={styles.top}>
          <span className={styles.label}>{label}</span>
          <span className={styles.topRight}>
            {tag}
            {info && (
              <Tooltip content={info}>
                <Info size={16} aria-label="Plus d'informations" />
              </Tooltip>
            )}
            {icon}
          </span>
        </div>
        <div className={styles.valueRow}>
          <strong className={cn(styles.value, size === "sm" && styles.valueSmall, emphasis === "danger" && styles.valueDanger)}>
            {value}
          </strong>
          {unit && <span className={styles.unit}>{unit}</span>}
        </div>
        {(detail || note) && (
          <div className={styles.footer}>
            <span>{detail}</span>
            <span>{note}</span>
          </div>
        )}
      </div>
      {progress !== undefined && (
        <div className={styles.track}>
          <div
            className={cn(styles.bar, styles[tone])}
            style={{ width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%` }}
          />
        </div>
      )}
    </Card>
  );
}