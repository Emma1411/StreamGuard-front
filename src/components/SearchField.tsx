import { Search } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";

import styles from "./SearchField.module.css";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  trailing?: ReactNode;
}

export function SearchField({ trailing, ...rest }: Props) {
  return (
    <label className={styles.field}>
      <Search size={18} aria-hidden="true" className={styles.icon} />
      <input className={styles.input} {...rest} />
      {trailing && <span className={styles.trailing}>{trailing}</span>}
    </label>
  );
}