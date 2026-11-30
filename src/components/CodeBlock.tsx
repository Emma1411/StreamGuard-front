import { Check, ChevronDown, Copy } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { useCopy } from "@/hooks/useCopy";
import { cn } from "@/utils/cn";

import styles from "./CodeBlock.module.css";

interface Props {
  title: string;
  subtitle?: string;
  code: string;
  tag?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  compact?: boolean;
}

const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

// coloration minimale du JSON
function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out.push(code.slice(last, index));
    if (match[1] !== undefined) {
      if (match[2] !== undefined) {
        out.push(
          <span key={key++} className={styles.key}>
            {match[1]}
          </span>,
          match[2],
        );
      } else {
        out.push(
          <span key={key++} className={styles.str}>
            {match[1]}
          </span>,
        );
      }
    } else if (match[3] !== undefined) {
      out.push(
        <span key={key++} className={styles.lit}>
          {match[3]}
        </span>,
      );
    } else {
      out.push(
        <span key={key++} className={styles.num}>
          {match[4]}
        </span>,
      );
    }
    last = index + match[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeBlock({
  title,
  subtitle,
  code,
  tag = "JSON",
  collapsible = false,
  defaultOpen = true,
  compact = false,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const { copied, copy } = useCopy();
  const content = useMemo(() => highlight(code), [code]);

  return (
    <div className={cn(styles.block, compact && styles.compact)}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        <div className={styles.actions}>
          <span className={styles.tag}>{tag}</span>
          <button type="button" className={styles.copy} onClick={() => void copy(code)}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copié" : "Copier"}
          </button>
          {collapsible && (
            <button
              type="button"
              className={cn(styles.toggle, open && styles.toggleOpen)}
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label={open ? "Replier" : "Déplier"}
            >
              <ChevronDown size={18} />
            </button>
          )}
        </div>
      </div>
      {open && <pre className={styles.pre}>{content}</pre>}
    </div>
  );
}