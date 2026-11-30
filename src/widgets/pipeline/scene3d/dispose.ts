import type { Material, Object3D } from "three";

interface Disposable {
  dispose: () => void;
}

type WithResources = Object3D & { geometry?: Disposable; material?: Material | Material[] };

// libère la mémoire GPU de tout ce qui est accroché sous `root`
export function disposeObject(root: Object3D): void {
  root.traverse((child) => {
    const node = child as WithResources;
    node.geometry?.dispose();
    const { material } = node;
    if (Array.isArray(material)) material.forEach((m) => m.dispose());
    else material?.dispose();
  });
}