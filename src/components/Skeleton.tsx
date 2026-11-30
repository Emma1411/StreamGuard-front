import styles from "./Skeleton.module.css";

interface Props {
  height?: number | string;
  width?: number | string;
}

export function Skeleton({ height = 16, width = "100%" }: Props) {
  return <div className={styles.skeleton} style={{ height, width }} aria-hidden="true" />;
}