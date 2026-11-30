import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/utils/cn";

import styles from "./Card.module.css";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "article" | "aside";
  tone?: "default" | "tinted" | "danger";
  padded?: boolean;
  children: ReactNode;
}

export function Card({
  as: Tag = "section",
  tone = "default",
  padded = true,
  className,
  children,
  ...rest
}: Props) {
  return (
    <Tag className={cn(styles.card, styles[tone], padded && styles.padded, className)} {...rest}>
      {children}
    </Tag>
  );
}