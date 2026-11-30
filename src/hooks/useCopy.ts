import { useCallback, useState } from "react";

export function useCopy(timeoutMs = 1500) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), timeoutMs);
      } catch {
        // presse-papiers indisponible (contexte non sécurisé)
      }
    },
    [timeoutMs],
  );

  return { copied, copy };
}