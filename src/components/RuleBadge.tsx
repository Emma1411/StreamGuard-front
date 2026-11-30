import { RULE_COLOR, RULE_LABEL } from "@/data/rules";
import type { RuleName } from "@/interfaces";

import styles from "./RuleBadge.module.css";

export function RuleBadge({ rule }: { rule: RuleName }) {
  const { fg, bg } = RULE_COLOR[rule];
  return (
    <span className={styles.badge} style={{ color: fg, background: bg }}>
      <span className={styles.dot} aria-hidden="true" />
      {RULE_LABEL[rule]}
    </span>
  );
}