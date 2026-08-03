import type { Point } from "@signal-foundry/core";
import type { Camera } from "./types";

export function createCamera(partial: Partial<Camera> = {}): Camera {
  return {
    x: partial.x ?? 0,
    y: partial.y ?? 0,
    zoom: partial.zoom ?? 1,
  };
}

export function screenToWorld(camera: Camera, screen: Point): Point {
  return {
    x: screen.x / camera.zoom + camera.x,
    y: screen.y / camera.zoom + camera.y,
  };
}

export function worldToScreen(camera: Camera, world: Point): Point {
  return {
    x: (world.x - camera.x) * camera.zoom,
    y: (world.y - camera.y) * camera.zoom,
  };
}

export function snapToGrid(point: Point, gridSize: number): Point {
  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  };
}
