// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { LIBRARY, partGeom, propsOf } from "../model/library";
import type { Part, Project, Rot } from "../model/types";
import { PartBody, PartLod, type BodyProps, type Sig } from "./PartBody";
import { lightAppearance } from "./lightAppearance";

const light: Part = { id: "indicator", kind: "led", x: 0, y: 0, rot: 0, props: {} };
const project: Project = { id: "instrument", name: "Instrument", main: "main", circuits: {}, updatedAt: 1 };
function render(signal?: Sig, options: Partial<BodyProps> = {}) {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><PartBody part={light} props={propsOf(light)} {...partGeom(light, project)} sig={signal ? { i: signal } : {}} sigKey="observed" {...options} /></svg>);
  return host;
}
function luminance(hex: string) {
  const long = hex.length === 4 ? "#" + hex.slice(1).split("").map((digit) => digit + digit).join("") : hex;
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(long.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

describe("a small logical instrument", () => {
  it.each([
    [{ v: 0, u: 0, w: 1 }, "low", "0"],
    [{ v: 1, u: 0, w: 1 }, "high", "1"],
    [{ v: 0, u: 1, w: 1 }, "unknown", "X"],
    [{ v: 1, u: 1, w: 1 }, "unknown", "X"],
  ] as const)("shows an explicit %s state without relying on colour", (signal, state, text) => {
    const appearance = lightAppearance(signal, String(propsOf(light).color ?? "#ffc93c")), drawn = render(signal);
    expect(appearance.state).toBe(state);
    expect(drawn.querySelector("[data-light-state]")?.getAttribute("data-light-state")).toBe(state);
    expect(drawn.querySelector("text")?.textContent).toBe(text);
    // A round bulb: lit in its own colour, frosted glass faintly tinted with it when 0, pale amber with a dashed rim when unknown.
    const lens = drawn.querySelector("[data-light-lens]")!;
    expect(lens.tagName.toLowerCase()).toBe("circle");
    expect(lens.getAttribute("fill")).toBe(state === "high" ? appearance.lens : state === "low" ? `color-mix(in srgb, ${String(propsOf(light).color ?? "#ffc93c")} var(--led-tint), var(--bulb-off))` : "var(--bulb-x)");
    expect(lens.getAttribute("stroke-dasharray")).toBe(state === "unknown" ? "2.4 2" : null);
    expect(drawn.querySelector("text")?.getAttribute("fill")).toBe(state === "high" ? appearance.ink : state === "low" ? "var(--bulb-ink-off)" : "var(--sig-x-text)");
  });

  it("keeps an unplugged bulb calm (its loose plug explains it) and a palette preview at 0", () => {
    const live = render(), preview = render(undefined, { preview: true });
    expect(live.querySelector("[data-light-state]")?.getAttribute("data-light-state")).toBe("unplugged");
    expect(live.querySelector("text")?.textContent).toBe("");
    // A connected bulb whose wire carries an unknown still says so.
    expect(render({ v: 0, u: 1, w: 1 }).querySelector("text")?.textContent).toBe("X");
    expect(preview.querySelector("[data-light-state]")?.getAttribute("data-light-state")).toBe("low");
    expect(preview.querySelector("text")?.textContent).toBe("0");
    expect(lightAppearance(undefined).state).toBe("low");
  });

  it("updates a memoized body when the same part leaves preview context", () => {
    const host = document.createElement("div"), root = createRoot(host);
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const body = (preview: boolean) => <svg><PartBody part={light} props={propsOf(light)} {...partGeom(light, project)} sig={{}} sigKey="empty" preview={preview} /></svg>;
    try {
      act(() => root.render(body(true)));
      expect(host.querySelector("text")?.textContent).toBe("0");
      act(() => root.render(body(false)));
      expect(host.querySelector("[data-light-state]")?.getAttribute("data-light-state")).toBe("unplugged");
    } finally {
      act(() => root.unmount());
      vi.unstubAllGlobals();
    }
  });

  it("is a precise LED on the 2×2 footprint with its input at the left centre, where saves expect it", () => {
    expect(LIBRARY.led!.geom(propsOf(light))).toEqual({ w: 2, h: 2, pins: [{ id: "i", dir: "in", side: "l", at: 1, width: 1 }] });
    // One round lens about a switch's height (both are 2 cells tall), inside its footprint: no dome, no socket.
    const lens = render().querySelector("[data-light-lens]")!;
    const dome = Number(lens.getAttribute("r")) * 2;
    expect(dome / 20).toBeGreaterThanOrEqual(0.75);
    expect(dome / 20).toBeLessThanOrEqual(0.9);
    expect(Number(lens.getAttribute("cx")) + dome / 2).toBeLessThanOrEqual(20);
    expect(render().querySelectorAll("rect")).toHaveLength(0);
    expect(render().querySelector(".interactive, [tabindex], button")).toBeNull();
  });

  it.each(["#34f5a0", "#000000", "#ffffff", "#ff0000", "#0000ff", "#777777", "#767676", "#f0f", "#114422"])("keeps the exact custom high colour %s and a readable bit", (color) => {
    const signal = { v: 1, u: 0, w: 1 }, appearance = lightAppearance(signal, color);
    const drawn = render(signal, { props: { color } });
    expect(appearance.lens).toBe(color);
    expect(drawn.querySelector("[data-light-lens]")?.getAttribute("fill")).toBe(color);
    expect(drawn.querySelector("text")?.getAttribute("fill")).toBe(appearance.ink);
    const values = [luminance(appearance.lens), luminance(appearance.ink)].sort((a, b) => b - a);
    expect((values[0]! + 0.05) / (values[1]! + 0.05)).toBeGreaterThanOrEqual(4.5);
    expect(lightAppearance({ v: 0, u: 0 }, color)).toEqual(lightAppearance({ v: 0, u: 0 }));
    expect(lightAppearance({ v: 1, u: 1 }, color)).toEqual(lightAppearance({ v: 0, u: 1 }));
  });

  it.each([0, 1, 2, 3] as Rot[])("keeps the bit upright at rotation %i without adding targets", (rot) => {
    const drawn = render({ v: 1, u: 0, w: 1 }, { part: { ...light, rot }, selected: true, factory: true, lite: true });
    // The bit turns about the lens centre.
    expect(drawn.querySelector("text")?.parentElement?.getAttribute("transform")).toBe(`rotate(${-rot * 90} 11.5 10)`);
    expect(drawn.querySelector('[stroke="var(--accent)"]')).not.toBeNull();
    expect(drawn.querySelector(".interactive, [tabindex], button")).toBeNull();
  });

  it("keeps the instrument silhouette in the palette and at low detail", () => {
    const preview = render(undefined, { preview: true });
    expect(preview.querySelector("text")?.textContent).toBe("0");
    for (const factory of [false, true]) {
      const host = document.createElement("div");
      host.innerHTML = renderToStaticMarkup(<svg><PartLod kind="led" W={20} H={20} hue="#34f5a0" lit={false} selected={false} showGlyph={false} factory={factory} /></svg>);
      expect(Number(host.querySelector("rect")?.getAttribute("rx"))).toBeCloseTo(4.6);
      expect(host.querySelector("circle")).toBeNull();
    }
  });
});
