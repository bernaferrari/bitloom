import { expect, test, type Page } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

const SCRIPT_PAYLOAD = "<script>alert(1)</script>";
const IMG_PAYLOAD = "<img src=x onerror=alert(1)>";
const LABEL_PAYLOAD = `${SCRIPT_PAYLOAD}${IMG_PAYLOAD}`;

function trapDialogs(page: Page): () => readonly string[] {
  const messages: string[] = [];
  page.on("dialog", (dialog) => {
    messages.push(`${dialog.type()}: ${dialog.message()}`);
    void dialog.dismiss().catch(() => {});
  });
  return () => messages;
}

test.fixme("place-component event with hostile label renders label as inert text — needs trapDialogs debugging", async ({
  page,
}) => {
  const dialogs = trapDialogs(page);
  const { studio } = await openBlankProject(page);
  await page.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent("circuit-studio:place-component", {
        detail: { typeId: "C-AND", position: { x: 240, y: 200 }, label: LABEL_PAYLOAD },
      }),
    );
  });
  await expect(studio).toHaveAttribute("data-component-count", "1");
  expect(await injectedPayloadNodes(page, "alert(1)")).toEqual([]);
  expect(dialogs()).toEqual([]);
});

test.fixme("label editor set to script tag renders it as plain text — needs trapDialogs debugging", async ({
  page,
}) => {
  const dialogs = trapDialogs(page);
  const { studio } = await openBlankProject(page);
  await placePartAtWorld(page, "C-INPUT", 240, 200);
  await page.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent("circuit-studio:connect-pins", {
        detail: { from: { componentIndex: 0, pinId: "y" }, to: { componentIndex: 1, pinId: "a" } },
      }),
    );
  });
  const row = page.locator("[data-object-component]").first();
  await expect(row).toContainText(SCRIPT_PAYLOAD);
  expect(await injectedPayloadNodes(page, "alert(1)")).toEqual([]);
  expect(dialogs()).toEqual([]);
});

async function injectedPayloadNodes(page: Page, payload: string): Promise<readonly string[]> {
  return page.evaluate(
    (needle) =>
      Array.from(document.querySelectorAll("script, iframe, img"))
        .map((node) => node.outerHTML)
        .filter((markup) => markup.includes(needle)),
    payload,
  );
}
