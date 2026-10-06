import type { CanvasThemeName } from "./canvasTheme";
import { FramePerformanceWindow } from "./framePerformance";
import {
  createSpatialCamera,
  createSpatialProjector,
  fitSpatialCameraToBounds,
  spatialRayPlanePoint,
  spatialScreenRay,
} from "./spatialCamera";
import { boundsOfSpatialPoints, buildSpatialGeometry } from "./spatialGeometry";
import { paintSpatialScene } from "./spatialPaint";
import { pickSpatialGeometry } from "./spatialPicking";
import { WireCrossingCache } from "./wireCrossings";
import type {
  SpatialCamera,
  SpatialProjectedPin,
  SpatialScene,
  SpatialViewport,
} from "./spatialTypes";

/** Demand-rendered projection of the live circuit; this class never edits the document. */
export class SpatialCanvasRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private scene: SpatialScene;
  private geometry: ReturnType<typeof buildSpatialGeometry>;
  private geometryDirty = false;
  private camera: SpatialCamera;
  private readonly cameras = new Map<SpatialCamera["projection"], SpatialCamera>();
  private viewport: SpatialViewport = { width: 1, height: 1 };
  private dpr = 1;
  private raf = 0;
  private active = true;
  private disposed = false;
  private theme: CanvasThemeName = "dark";
  private readonly performance = new FramePerformanceWindow();
  private readonly wireCrossings = new WireCrossingCache();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    camera: SpatialCamera,
    scene: SpatialScene,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Spatial view requires a canvas 2D context");
    this.ctx = ctx;
    this.camera = camera;
    this.scene = scene;
    this.geometry = buildSpatialGeometry(scene, this.wireCrossings);
    this.cameras.set(camera.projection, camera);
    this.resize();
  }

  setScene(scene: SpatialScene): void {
    if (this.disposed) return;
    this.scene = scene;
    this.geometryDirty = true;
    this.invalidate();
  }
  getScene(): SpatialScene {
    return this.scene;
  }
  setCamera(camera: SpatialCamera): void {
    if (this.disposed) return;
    this.camera = camera;
    this.cameras.set(camera.projection, camera);
    this.invalidate();
  }
  getCamera(): SpatialCamera {
    return this.camera;
  }
  setMode(mode: "2.5d" | "3d"): void {
    const projection = mode === "3d" ? "perspective" : "orthographic";
    if (projection === this.camera.projection) return;
    this.updateGeometry();
    this.setCamera(
      this.cameras.get(projection) ??
        fitSpatialCameraToBounds(this.geometry.bounds, this.viewport, {
          ...createSpatialCamera(projection),
          yaw: this.camera.yaw,
          pitch: this.camera.pitch,
        }),
    );
  }
  setTheme(theme: string): void {
    this.theme = theme === "light" ? "light" : "dark";
    this.invalidate();
  }
  setActive(active: boolean): void {
    this.active = active;
    if (active) this.invalidate();
    else this.stop();
  }
  resize(): void {
    if (this.disposed) return;
    const rect = this.canvas.getBoundingClientRect();
    const viewport = { width: Math.max(1, rect.width), height: Math.max(1, rect.height) };
    const dpr = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1));
    const width = Math.round(viewport.width * dpr),
      height = Math.round(viewport.height * dpr);
    if (
      viewport.width === this.viewport.width &&
      viewport.height === this.viewport.height &&
      dpr === this.dpr &&
      this.canvas.width === width &&
      this.canvas.height === height
    )
      return;
    this.viewport = viewport;
    this.dpr = dpr;
    // Reassigning either dimension reallocates the buffer and resets the context.
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.invalidate();
  }
  render(): void {
    if (this.disposed || !this.active) return;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.updateGeometry();
    const began = performance.now();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    paintSpatialScene(this.ctx, this.geometry, this.scene, this.camera, this.viewport, this.theme);
    this.performance.record(performance.now() - began);
  }
  start(): void {
    this.setActive(true);
  }
  stop(): void {
    this.active = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  destroy(): void {
    this.stop();
    this.active = false;
    this.disposed = true;
  }
  getFramePerformance() {
    return this.performance.snapshot();
  }
  clientToScreen(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }
  pick(screen: { x: number; y: number }, radius = 12) {
    this.updateGeometry();
    return this.disposed
      ? null
      : pickSpatialGeometry(this.geometry, this.camera, this.viewport, screen, radius);
  }
  getProjectedPins(limit = 512): { pins: SpatialProjectedPin[]; truncated: boolean } {
    this.updateGeometry();
    const pins: SpatialProjectedPin[] = [];
    if (this.disposed) return { pins, truncated: false };
    const cap = Math.min(512, Math.max(0, Number.isFinite(limit) ? Math.floor(limit) : 512));
    const project = createSpatialProjector(this.camera, this.viewport);
    for (const part of this.geometry.parts)
      for (const pin of part.pins) {
        if (!pin.id) continue;
        const point = project(pin);
        if (
          !point.visible ||
          point.x < 0 ||
          point.x > this.viewport.width ||
          point.y < 0 ||
          point.y > this.viewport.height
        )
          continue;
        if (pins.length === cap) return { pins, truncated: true };
        pins.push({
          componentId: part.component.id,
          pinId: pin.id,
          ...(pin.dir !== undefined ? { dir: pin.dir } : {}),
          x: point.x,
          y: point.y,
        });
      }
    return { pins, truncated: false };
  }
  screenToPlane(screen: { x: number; y: number }, layerId = this.scene.activeLayerId ?? "L0") {
    const index = this.scene.layers.findIndex((layer) => layer.id === layerId);
    const layer = this.scene.layers[index];
    if (layer?.visible === false || this.disposed) return null;
    const point = spatialRayPlanePoint(
      spatialScreenRay(this.camera, this.viewport, screen),
      layer?.z ?? Math.max(0, index) * 100,
    );
    return point ? { x: point.x, y: point.y } : null;
  }
  focus(ids: readonly string[] = []): void {
    this.updateGeometry();
    const selected = new Set(ids);
    const points = [
      ...this.geometry.parts
        .filter((part) => selected.has(part.component.id))
        .flatMap((part) => [part.bounds.min, part.bounds.max]),
      ...this.geometry.routes
        .filter((route) => selected.has(route.wire.id))
        .flatMap((route) => route.points),
    ];
    this.setCamera(
      fitSpatialCameraToBounds(
        ids.length ? boundsOfSpatialPoints(points) : this.geometry.bounds,
        this.viewport,
        this.camera,
      ),
    );
  }
  reset(): void {
    this.updateGeometry();
    this.setCamera(
      fitSpatialCameraToBounds(
        this.geometry.bounds,
        this.viewport,
        createSpatialCamera(this.camera.projection),
      ),
    );
  }
  private invalidate(): void {
    if (!this.active || this.disposed || this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.render();
    });
  }
  private updateGeometry(): void {
    if (!this.geometryDirty || this.disposed) return;
    this.geometry = buildSpatialGeometry(this.scene, this.wireCrossings);
    this.geometryDirty = false;
  }
}
