import { Button, type ButtonSize, type ButtonVariant } from "@signal-foundry/ui";
import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "./test/renderSolid";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("shared button contract", () => {
  it("maps every advertised variant to one distinct semantic class", () => {
    const variants: ButtonVariant[] = [
      "primary",
      "secondary",
      "outline",
      "soft",
      "ghost",
      "destructive",
    ];
    rendered = renderSolid(() => (
      <>
        {variants.map((variant) => (
          <Button variant={variant}>{variant}</Button>
        ))}
      </>
    ));

    const buttons = [...rendered.container.querySelectorAll("button")];
    expect(buttons).toHaveLength(variants.length);
    expect(buttons.map((button) => button.className)).toEqual(
      variants.map((variant) => `cs-btn cs-btn--${variant} cs-btn--md`),
    );
  });

  it("maps text and icon sizes to stable box classes", () => {
    const sizes: ButtonSize[] = ["xs", "sm", "md", "lg", "icon-xs", "icon-sm"];
    rendered = renderSolid(() => (
      <>
        {sizes.map((size) => (
          <Button size={size} aria-label={size}>
            {size}
          </Button>
        ))}
      </>
    ));

    expect(
      [...rendered.container.querySelectorAll("button")].map((button) => button.className),
    ).toEqual(sizes.map((size) => `cs-btn cs-btn--primary cs-btn--${size}`));
  });
});
