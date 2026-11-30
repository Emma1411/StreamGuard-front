import type { ReactNode } from "react";

import styles from "./SectionHeader.module.css";

interface Props {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function SectionHeader({ title, subtitle, right }: Props) {
  return (
    <div className={styles.head}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.sub}>{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}