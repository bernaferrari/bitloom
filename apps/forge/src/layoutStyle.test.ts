import { describe, expect, it } from "vitest";
import { createElement, type CSSProperties } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { layoutLength } from "./layoutStyle";

describe("dynamic layout lengths", () => {
  it("keeps grid placement and fractional viewport geometry in CSS pixels", () => {
    const grid = { left: -12.5, top: 0, width: 317.25, height: 240 };
    const css = Object.fromEntries(
      Object.entries(grid).map(([key, value]) => [key, layoutLength(value)]),
    );
    expect(css).toEqual({ left: "-12.5px", top: "0px", width: "317.25px", height: "240px" });
  });

  it("preserves responsive units and calculated lengths", () => {
    const lengths = ["100%", "42dvh", "calc(100vw - 24px)", "var(--panel-width)"];
    expect(lengths.map(layoutLength)).toEqual(lengths);
  });

  it("leaves an absent dynamic length absent so a conditional style can be removed", () => {
    expect(layoutLength(undefined)).toBeUndefined();
  });

  it("serializes numeric flex values without adding pixel units alongside a dynamic width", () => {
    const markup = renderToStaticMarkup(
      createElement("div", {
        style: {
          "--forge-layout-flex-grow": 2,
          "--forge-layout-width": layoutLength(120),
        } as CSSProperties,
      }),
    );
    expect(markup).toContain("--forge-layout-flex-grow:2");
    expect(markup).toContain("--forge-layout-width:120px");
    expect(markup).not.toContain("flex-grow:2px");
  });
});
