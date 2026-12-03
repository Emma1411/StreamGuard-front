
import { Info } from "lucide-react";
import { DEMO_LINKS } from "@/data/settings";
import { DEMO_MODE } from "@/utils/env";

import styles from "./DemoBanner.module.css";

export function DemoBanner() {
  if (!DEMO_MODE) return null;

  return (
    <div className={styles.banner} role="note">
      <Info size={18} aria-hidden="true" />
      <span>
        <strong>Mode démonstration.</strong> Ces données ont été enregistrées sur le pipeline réel puis rejouées dans le navigateur : rien n'est calculé en direct.{" "}
        {DEMO_LINKS.video && (
          <a href={DEMO_LINKS.video}>Voir la vidéo du pipeline en direct</a>
        )}
        {DEMO_LINKS.video && DEMO_LINKS.repo && " · "}
        {DEMO_LINKS.repo && (
          <a href={DEMO_LINKS.repo}>Code source</a>
        )}
      </span>
    </div>
  );
}
