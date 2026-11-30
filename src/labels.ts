import type { Object3D, PerspectiveCamera } from "three";
import { Vector3 } from "three";

import styles from "./scene3d.module.css";

interface Entry {
  el: HTMLElement;
  anchor: Object3D;
  valueEl: HTMLElement | null;
}

/** Étiquettes HTML posées sur la scène : texte net et accessible, déplacé à chaque image sans passer par React. */
export class LabelLayer {
  private readonly overlay: HTMLElement;
  private readonly entries = new Map<string, Entry>();
  private readonly v = new Vector3();

  constructor(overlay: HTMLElement) {
    this.overlay = overlay;
  }

  add(id: string, text: string, anchor: Object3D, kind: "node" | "partition"): void {
    const el = document.createElement("div");
    el.className = kind === "node" ? styles.label : `${styles.label} ${styles.partition}`;
    const title = document.createElement("span");
    title.className = styles.labelTitle;
    title.textContent = text;
    el.appendChild(title);

    let valueEl: HTMLElement | null = null;
    if (kind === "node") {
      valueEl = document.createElement("span");
      valueEl.className = styles.labelValue;
      el.appendChild(valueEl);
    }
    this.overlay.appendChild(el);
    this.entries.set(id, { el, anchor, valueEl });
  }

  setValue(id: string, text: string): void {
    const entry = this.entries.get(id);
    if (entry?.valueEl && entry.valueEl.textContent !== text) entry.valueEl.textContent = text;
  }

  update(camera: PerspectiveCamera, width: number, height: number): void {
    for (const { el, anchor } of this.entries.values()) {
      anchor.getWorldPosition(this.v);
      this.v.project(camera);
      const visible = this.v.z < 1;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) continue;
      const x = (this.v.x * 0.5 + 0.5) * width;
      const y = (-this.v.y * 0.5 + 0.5) * height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  dispose(): void {
    for (const { el } of this.entries.values()) el.remove();
    this.entries.clear();
  }
}