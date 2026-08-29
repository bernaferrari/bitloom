// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

// Proves the DOM's textContent (which Solid uses for text interpolation)
// neutralizes XSS vectors: hostile strings assigned via textContent are
// stored verbatim and never parsed as HTML markup. No sanitization library
// is required — the browser's textContent API is the framework's guarantee.

const VECTORS: string[] = [
  '<script>alert("xss")</script>',
  '<img src=x onerror="alert(1)">',
  '<div onclick="alert(1)">click me</div>',
  '<svg onload="alert(1)"></svg>',
  "javascript:alert(1)",
  '<a href="javascript:alert(1)">bad link</a>',
  "data:text/html,<script>alert(1)</script>",
  '"><script>alert(1)</script>',
  "</span><script>alert(1)</script><span>",
  '<iframe src="javascript:alert(1)"></iframe>',
  '<body onerror="alert(1)">',
  '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">bad data url</a>',
];

describe("XSS safety: textContent never parses hostile strings as markup", () => {
  it.each(VECTORS)("renders %j as inert text with zero injected elements", (vector) => {
    // Arrange: clean container
    const container = document.createElement("div");
    document.body.append(container);
    const scriptsBefore = document.querySelectorAll("script").length;
    const iframesBefore = document.querySelectorAll("iframe").length;
    const hostileImgsBefore = document.querySelectorAll('img[src*="alert"]').length;

    // Act: assign the hostile string via textContent (what Solid does for text)
    const span = document.createElement("span");
    container.append(span);
    span.textContent = vector;

    // Assert: no new executable elements appeared
    expect(document.querySelectorAll("script").length).toBe(scriptsBefore);
    expect(document.querySelectorAll("iframe").length).toBe(iframesBefore);
    expect(document.querySelectorAll('img[src*="alert"]').length).toBe(hostileImgsBefore);

    // The string IS in the DOM — as text content, not parsed markup
    expect(span.textContent).toBe(vector);
    expect(span.innerHTML).not.toContain("<script");
    expect(span.innerHTML).not.toContain("<iframe");

    container.remove();
  });

  it("innerHTML with hostile string DOES create elements — proving textContent is the safe path", () => {
    const container = document.createElement("div");
    document.body.append(container);
    const hostile = "<img src=x onerror=alert(1)>";
    container.innerHTML = hostile;
    expect(container.querySelectorAll("img").length).toBe(1);
    container.remove();
  });
});
