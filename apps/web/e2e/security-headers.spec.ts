import { expect, test } from "@playwright/test";

test("preview server sends security headers enforced at the HTTP level", async ({ page }) => {
  const response = await page.goto("/");
  expect(response, "app root should return a response").not.toBeNull();

  const headers = response!.headers();

  const csp = headers["content-security-policy"];
  expect(csp, "Content-Security-Policy header must be present").toBeTruthy();
  expect(csp).toContain("frame-ancestors");

  expect(headers["x-content-type-options"], "X-Content-Type-Options must be nosniff").toBe(
    "nosniff",
  );

  const xfo = headers["x-frame-options"];
  expect(xfo, "X-Frame-Options must be present").toBeTruthy();
  expect(["DENY", "SAMEORIGIN"]).toContain(xfo);
});
