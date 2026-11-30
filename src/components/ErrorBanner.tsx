import { AlertTriangle } from "lucide-react";

import { Button } from "./Button";
import styles from "./ErrorBanner.module.css";

interface Props {
  message: string;
  detail?: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, detail, onRetry }: Props) {
  return (
    <div className={styles.banner} role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <div className={styles.text}>
        <strong>{message}</strong>
        {detail && <span>{detail}</span>}
      </div>
      {onRetry && (
        <Button size="sm" variant="danger" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}