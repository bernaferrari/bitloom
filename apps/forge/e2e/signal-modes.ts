import { expect, type Page } from "@playwright/test";
import { signalTriggerLabel } from "../src/ui/signalDetailCopy";

export type SignalMode = "On selection" | "All signals" | "Hidden";
export interface SignalTraffic {
  captured: { wire: string }[];
  carriers: { id: string; wire?: string; part?: string; pin?: string }[];
  words: number;
}

/** Both rendered transport layers matter: old change packets and steady observed carriers. */
export async function signalTraffic(page: Page, mode: string): Promise<SignalTraffic> {
  return page.evaluate((mode) => {
    if (mode !== "Schematic") {
      const signals = (window as unknown as { __forge3d: { signals(): { captured: { wire: string }[]; carriers: { id: string; wire?: string; part?: string; pin?: string }[]; words: unknown[] } } }).__forge3d.signals();
      return { captured: signals.captured.map(({ wire }) => ({ wire })), carriers: signals.carriers.map(({ id, wire, part, pin }) => ({ id, wire, part, pin })), words: signals.words.length };
    }
    const captured = [...document.querySelectorAll('[data-signal-packet][display="inline"]')].map((element) => ({ wire: element.getAttribute("data-signal-packet")! }));
    const carriers = [...document.querySelectorAll('[data-signal-carrier][display="inline"]')].map((element) => {
      const id = element.getAttribute("data-signal-carrier")!, part = element.getAttribute("data-signal-carrier-part") ?? undefined;
      return part ? { id, part, pin: id.slice(part.length + 1) } : { id, wire: id };
    });
    return { captured, carriers, words: captured.length + carriers.length };
  }, mode);
}

export async function expectNoSignalTraffic(page: Page, mode: string) {
  await expect.poll(async () => {
    const traffic = await signalTraffic(page, mode);
    return { captured: traffic.captured.length, carriers: traffic.carriers.length, words: traffic.words };
  }).toEqual({ captured: 0, carriers: 0, words: 0 });
}

/** Choose the real disclosure's explicit mode; selection never doubles as a binary toggle. */
export async function chooseSignalMode(page: Page, mode: SignalMode, touch = false) {
  const trigger = page.locator(".cs-signal-toggle");
  if (!await trigger.count()) {
    const more = page.getByRole("button", {name:"More",exact:true});
    if (touch) await more.tap(); else await more.click();
    const menu = page.getByRole("dialog", {name:"More",exact:true});
    const radio = menu.getByRole("radio",{name:mode,exact:true});
    if(touch) await menu.locator("label").filter({has:page.getByRole("radio",{name:mode,exact:true})}).tap();
    else await radio.check();
    await expect(radio).toBeChecked();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(more).toBeFocused();
    return;
  }
  if (await trigger.getAttribute("aria-expanded") !== "true") {
    if (touch) await trigger.tap(); else await trigger.click();
  }
  const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  await expect(dialog).toBeVisible();
  const radio = dialog.getByRole("radio", { name: mode, exact: true });
  if (touch) await dialog.locator("label").filter({ has: page.getByRole("radio", { name: mode, exact: true }) }).tap();
  else await radio.check();
  await expect(radio).toBeChecked();
  if (touch) await dialog.getByRole("button", { name: "Close signal detail", exact: true }).tap();
  else { await radio.focus(); await page.keyboard.press("Escape"); await expect(trigger).toBeFocused(); }
  await expect(dialog).toBeHidden();
  await expect(trigger).toHaveAccessibleName(signalTriggerLabel("en", mode === "Hidden" ? "hidden" : mode === "All signals" ? "all" : "contextual"));
}
