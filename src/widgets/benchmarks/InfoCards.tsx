import { Card } from "@/components/Card";
import type { BenchData } from "@/interfaces";
import { fmtDec, fmtInt } from "@/utils/format";

import styles from "./benchmarks.module.css";

export function InfoCards({ sample }: { sample: BenchData }) {
  const { config } = sample;

  return (
    <div className={styles.infoGrid}>
      <Card className={styles.infoCard}>
        <h3>Protocole de mesure</h3>
        <p>
          {fmtInt(config.duration_seconds)} s par exécution dont {fmtInt(config.warmup_seconds)} s d'échauffement exclues ;
          {" "}{config.repetitions} répétitions prévues. Les tableaux affichent la médiane des exécutions disponibles.
        </p>
      </Card>
      <Card className={styles.infoCard}>
        <h3>Producteur</h3>
        <p>
          linger.ms = {config.linger_ms}, batch.size = {fmtInt(config.batch_size)} octets ({fmtDec(config.batch_size / 1024, 0)} Ko),
          {" "}{fmtInt(config.accounts)} comptes simulés, producteur idempotent (acks=all).
        </p>
      </Card>
      <Card className={styles.infoCard}>
        <h3>Topologie par défaut</h3>
        <p>
          {config.partitions} partitions ; {config.validators} instances du validator et {config.detectors} du detector,
          {" "}sauf pour les configurations qui font varier ces valeurs (voir le tableau).
        </p>
      </Card>
    </div>
  );
}