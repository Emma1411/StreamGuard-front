import { Cpu } from "lucide-react";

import { Card } from "@/components/Card";
import type { BenchData } from "@/interfaces";
import { fmtDec } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function BenchBanner({ machine }: { machine: BenchData["machine"] | null }) {
  return (
    <Card tone="tinted">
      <div className={styles.banner}>
        <div className={styles.bannerIcon}>
          <Cpu size={22} aria-hidden="true" />
        </div>
        <div className={styles.bannerText}>
          <span className="eyebrow">Banc d'essai</span>
          {machine ? (
            <p>
              <strong>
                {machine.processor}, {machine.cpu_count_logical} cœurs logiques, {fmtDec(machine.ram_gb, 1)} Go de RAM
              </strong>{" "}
              ({machine.platform}). Kafka, les applications et le simulateur partagent cette machine : le débit mesuré en dépend.
            </p>
          ) : (
            <p>Aucune mesure disponible. Lance make bench-quick, puis make bench-summary.</p>
          )}
        </div>
      </div>
    </Card>
  );
}