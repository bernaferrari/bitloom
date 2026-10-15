import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { fitLearningPose } from "./learningCamera";

describe("guided lesson camera", () => {
  it.each([
    [1440, 844],
    [1024, 712],
    [800, 1180],
  ])("keeps a wide circuit within the unoccluded %ix%i area", (width, height) => {
    const region =
      width > 900
        ? { x: 380, y: 40, w: width - 430, h: height - 140 }
        : { x: 48, y: 390, w: width - 96, h: height - 490 };
    const points = [-2.5, 2.5].flatMap((x) =>
      [-1, 1.8].flatMap((z) => [0, 0.3].map((y) => new THREE.Vector3(x, y, z))),
    );
    for (const fov of [0, 38]) {
      const pose = fitLearningPose(
        {
          target: new THREE.Vector3(),
          dir: new THREE.Vector3(-0.55, 0.95, 1.2).normalize(),
          vh: 4,
          fov,
        },
        points,
        width,
        height,
        region,
      );
      const camera = fov
        ? new THREE.PerspectiveCamera(fov, width / height, 0.001, 10000)
        : new THREE.OrthographicCamera(
            (-pose.vh * width) / height / 2,
            (pose.vh * width) / height / 2,
            pose.vh / 2,
            -pose.vh / 2,
            0.001,
            10000,
          );
      const distance = fov
        ? pose.vh / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)))
        : pose.vh * 4;
      camera.position.copy(pose.target).addScaledVector(pose.dir, distance);
      camera.lookAt(pose.target);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      for (const point of points) {
        const p = point.clone().project(camera);
        const x = ((p.x + 1) * width) / 2,
          y = ((1 - p.y) * height) / 2;
        expect(x).toBeGreaterThanOrEqual(region.x - 1);
        expect(x).toBeLessThanOrEqual(region.x + region.w + 1);
        expect(y).toBeGreaterThanOrEqual(region.y - 1);
        expect(y).toBeLessThanOrEqual(region.y + region.h + 1);
      }
    }
  });
});
