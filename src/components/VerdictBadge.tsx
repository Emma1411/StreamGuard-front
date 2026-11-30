import { Check, FlaskConical, X } from "lucide-react";

import { Badge } from "./Badge";

export type Verdict = "pass" | "fail" | "demo";

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  if (verdict === "pass") {
    return (
      <Badge tone="ok">
        <Check size={12} aria-hidden="true" />
        PASS
      </Badge>
    );
  }
  if (verdict === "fail") {
    return (
      <Badge tone="danger">
        <X size={12} aria-hidden="true" />
        FAIL
      </Badge>
    );
  }
  return (
    <Badge tone="indigo">
      <FlaskConical size={12} aria-hidden="true" />
      Démonstration
    </Badge>
  );
}