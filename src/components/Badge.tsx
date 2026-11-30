import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

import styles from "./Badge.module.css";

export type BadgeTone = "neutral" | "primary" | "teal" | "ok" | "danger" | "warn" | "indigo";

interface Props {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  title?: string;
  children: ReactNode;
}

export function Badge({ tone = "neutral", dot = false, className, title, children }: Props) {
  return (
    <span className={cn(styles.badge, styles[tone], className)} title={title}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {children}
    </span>
  );
}