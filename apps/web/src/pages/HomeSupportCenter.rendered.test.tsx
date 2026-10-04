import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { HomeSupportCenter } from "./HomeSupportCenter";
import type { LocaleId } from "../lib/i18n";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function renderHelp(locale: LocaleId) {
  rendered = renderSolid(() => (
    <Router>
      <Route path="/" component={() => <HomeSupportCenter locale={locale} hidden={false} />} />
    </Router>
  ));
  return rendered.container;
}

function searchFor(surface: HTMLElement, term: string) {
  const input = surface.querySelector<HTMLInputElement>("input[type='search']")!;
  input.value = term;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  return input;
}

describe("HomeSupportCenter", () => {
  it("finds full-answer terms while keeping technical answers collapsed", () => {
    const surface = renderHelp("en");
    searchFor(surface, "chip guts");
    expect(surface.querySelectorAll("[data-support-faq]")).toHaveLength(1);
    expect(surface.querySelector("[data-support-faq='hierarchy']")).toBeTruthy();
    expect(surface.querySelector<HTMLDetailsElement>(".cs-support-technical")?.open).toBe(false);
    expect(surface.querySelector("[data-support-results]")?.textContent).toContain(
      "1 answer found",
    );
  });

  it("supports accent-free Portuguese search and Escape without moving focus", () => {
    const surface = renderHelp("pt-BR");
    const input = searchFor(surface, "simulacao");
    input.focus();
    expect(surface.querySelector("[data-support-faq='softlock']")).toBeTruthy();
    expect(surface.querySelectorAll("[data-support-faq]")).toHaveLength(1);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(surface.querySelectorAll("[data-support-faq]")).toHaveLength(15);
  });

  it("makes a no-result search reversible and returns focus to search", () => {
    const surface = renderHelp("en");
    const input = searchFor(surface, "nothing-could-match-this");
    expect(surface.querySelector(".cs-secondary-empty")?.textContent).toContain("No answers found");
    surface.querySelector<HTMLButtonElement>(".cs-secondary-empty button")?.click();
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(surface.querySelectorAll("[data-support-faq]")).toHaveLength(15);
    expect(surface.querySelector("[data-support-faq='crash'] a")?.getAttribute("href")).toBe(
      "/#recovery",
    );
  });
});
