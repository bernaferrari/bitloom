import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { ShareCard } from "./ShareCard";

let rendered: RenderedSolid | undefined;

beforeEach(() => {
  localStorage.setItem("circuit-studio.locale", "en");
});

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  localStorage.clear();
});

describe("ShareCard", () => {
  it("leads with concise local actions and keeps advanced exports collapsed", () => {
    rendered = renderSolid(() => (
      <ShareCard
        projectName="Certification"
        circuitName="Main"
        partCount={5}
        wireCount={2}
        onExportPng={vi.fn()}
        onExportGit={vi.fn()}
        onExportVhdl={vi.fn()}
        onCopyRemix={vi.fn()}
      />
    ));

    const card = rendered.container.querySelector("[data-share-card]");
    expect(card?.textContent).toContain("5 parts · 2 wires");
    expect(card?.textContent).toContain("Copy project summary");
    expect(card?.textContent).toContain("Copy editable snapshot");
    expect(card?.textContent).not.toMatch(/board proof|board lab|board|no cloud/i);
    expect(
      rendered.container.querySelector<HTMLDetailsElement>("[data-share-advanced]")?.open,
    ).toBe(false);
    expect(rendered.container.querySelector("[data-share-card]")?.getAttribute("aria-label")).toBe(
      "Share and export",
    );
  });
});
