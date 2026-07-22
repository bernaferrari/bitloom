import type { Camera, Scene } from "./types";

export type SceneGraph = {
  camera: Camera;
  scene: Scene;
  dpr: number;
};

export function createSceneGraph(
  camera: Camera,
  scene: Scene,
  dpr = 1,
): SceneGraph {
  return { camera, scene, dpr };
}
