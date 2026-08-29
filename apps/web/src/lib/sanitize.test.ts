import { createComponent } from "solid-js";
import { h, render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";

// Proves Solid's text rendering neutralizes XSS vectors: user input rendered
// via JSX/hyperscript text interpolation is inserted verbatim as text, never
// parsed as markup. No sanitization library is required — the escaping is the
// framework's job, and these tests pin that behavior.

let container: HTMLDivElement | undefined;
let dispose: (() => void) | undefined;

afterEach(() => {
  dispose?.();
  dispose = undefined;
  container?.remove();
  container = undefined;
});

/** Renders arbitrary user input as Solid text content (the common pattern for
 *  project names, circuit names, and component labels across the app). */
function renderUserText(input: string): HTMLDivElement {
  container = document.createElement("div");
  document.body.append(container);
  const TextSlot = (props: { value: string }) => h("span", { "data-user-text": true }, props.value);
  dispose = render(() => createComponent(TextSlot, { value: input }), container);
  return container;
}

const VECTORS: string[] = [
  '<script>alert("xss")</script>',
  '<img src=x onerror="alert(1)">',
  '<div onclick="alert(1)">click me</div>',
  '<svg onload="alert(1)"></svg>',
  'javascript:alert(1)',
  '<a href="javascript:alert(1)">bad link</a>',
  'data:text/html,<script>alert(1)</script>',
  '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">bad data url</a>',
  '"><script>alert(1)</script>',
  '</span><script>alert(1)</script><span>',
  "<iframe src=\"javascript:alert(1)\"></iframe>",
  '<body onerror="alert(1)">',
];

describe("solid text rendering XSS safety", () => {
  it.each(VECTORS)("inserts %j verbatim as text, never as markup", (vector) => {
    const scriptsBefore = document.querySelectorAll("script").length;
    const root = renderUserText(vector);

    const slot = root.querySelector("[data-user-text]") as HTMLElement;
    // The raw string is preserved exactly as a text node — nothing is parsed.
    expect(slot.textContent).toBe(vector);
    expect(slot.childNodes).toHaveLength(1);
    expect(slot.childNodes[0].nodeType).toBe(Node.TEXT_NODE);

    // No element children were created inside the slot.
    expect(slot.children).toHaveLength(0);

    // No event-handler attributes anywhere in the rendered tree.
    for (const el of root.querySelectorAll("*")) {
      for (const attr of Array.from(el.attributes)) {
        expect(attr.name.toLowerCase().startsWith("on")).toBe(false);
      }
    }

    // No <script> element was added to the document.
    expect(document.querySelectorAll("script").length).toBe(scriptsBefore);
  });

  it("does not execute injected handlers", () => {
    let fired = 0;
    const spy = vi.spyOn(window, "alert").mockImplementation(() => {
      fired += 1;
    });
    renderUserText('<img src=x onerror="alert(1)"><script>alert(1)</script>');
    expect(fired).toBe(0);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("attribute interpolation cannot break out of the attribute", () => {
    const vector = 'x" onerror="alert(1)" data-injected="';
    container = document.createElement("div");
    document.body.append(container);
    const LabelSlot = (props: { value: string }) => h("span", { title: props.value }, "label");
    dispose = render(() => createComponent(LabelSlot, { value: vector }), container);

    const slot = container.querySelector("span") as HTMLSpanElement;
    // Solid sets the attribute via DOM APIs — the value cannot escape it.
    expect(slot.getAttribute("title")).toBe(vector);
    expect(slot.hasAttribute("onerror")).toBe(false);
    expect(slot.hasAttribute("data-injected")).toBe(false);
    expect(container.children).toHaveLength(1);
  });

  it("javascript: and data: URLs stay inert strings, not navigable markup", () => {
    const root = renderUserText('javascript:alert(1)');

    const slot = root.querySelector("[data-user-text]") as HTMLElement;
    expect(slot.querySelector("a")).toBeNull();
    expect(slot.textContent).toBe("javascript:alert(1)");
  });
});
