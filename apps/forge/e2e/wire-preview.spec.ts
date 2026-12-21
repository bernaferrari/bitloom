import { openCircuitNavigator, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { placedPins } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { buildScene } from "../src/canvas/scene";
import { expectNoSignalTraffic } from "./signal-modes";

const fixture: Project = {
  id: "wire-preview",
  name: "A clear connection",
  main: "main",
  updatedAt: 1,
  circuits: {
    main: {
      id: "main",
      name: "Main",
      notes: [],
      parts: [
        { id: "a", kind: "switch", label: "SIGNAL A", x: 0, y: 0, rot: 0, props: {} },
        { id: "b", kind: "switch", label: "SIGNAL B", x: 0, y: 9, rot: 0, props: {} },
        { id: "relay", kind: "buf", label: "RELAY", x: 18, y: 0, rot: 0, props: { bits: 1 } },
        { id: "wide", kind: "buf", label: "WIDE", x: 18, y: 9, rot: 0, props: { bits: 8 } },
        {
          id: "logic",
          kind: "and",
          label: "LOGIC",
          x: 34,
          y: 0,
          rot: 0,
          props: { inputs: 2, bits: 1 },
        },
      ],
      wires: [{ id: "a-relay", from: { part: "a", pin: "o" }, to: { part: "relay", pin: "i0" } }],
    },
  },
};

async function observed(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { wirePreviewModule?: string };
    const source = (browser.wirePreviewModule ??= performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!);
    const { editor } = await import(source);
    const state = editor.get();
    return {
      project: state.project as Project,
      selection: state.selection as string[],
      past: state.past.length as number,
      future: state.future.length as number,
    };
  });
}
async function point(page: Page, mode: string, part: string, pin: string) {
  if (mode === "Schematic") {
    const hit = page.locator(`.canvas [data-part-of="${part}"][data-pin="${pin}"]`);
    await expect(hit).toBeInViewport({ ratio: 1 });
    const box = (await hit.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }
  const component = fixture.circuits.main!.parts.find((candidate) => candidate.id === part)!;
  const p = placedPins(component, fixture).find((candidate) => candidate.spec.id === pin)!;
  return page.evaluate(
    ({ x, y }) =>
      (
        window as unknown as {
          __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } };
        }
      ).__forge3d.screenOf(x, y, 0.03),
    p.pos,
  );
}
async function drag(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  touch: boolean,
) {
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ ...from, id: 1 }],
    });
    await expect(page.locator(".cs-wire-preview")).toHaveAttribute("data-wire-status", "dragging");
    for (let step = 1; step <= 12; step++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          {
            x: from.x + ((to.x - from.x) * step) / 12,
            y: from.y + ((to.y - from.y) * step) / 12,
            id: 1,
          },
        ],
      });
    return async () => {
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    };
  }
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await expect(page.locator(".cs-wire-preview")).toHaveAttribute("data-wire-status", "dragging");
  await page.mouse.move(to.x, to.y, { steps: 12 });
  return () => page.mouse.up();
}
async function undo(page: Page) {
  await openCircuitNavigator(page);
  const dialog = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await dialog.getByRole("button", { name: "Undo", exact: true }).click();
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(
    path,
    resolve(directory, `forge-wire-${name}-${info.project.name.replace("chromium-", "")}.png`),
  );
}

for (const mode of ["Schematic", "2.5D", "3D"])
  test(`${mode}: real pointer previews explain mismatch, replacement and valid wiring without changing cancelled work`, async ({
    page,
  }, info) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    const touch = !!info.project.use.hasTouch;
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("forge:locale", "en");
    });
    await page.goto("/#/");
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Open file", exact: true }).click();
    await (
      await chooser
    ).setFiles({
      name: "wire-preview.forge.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(fixture)),
    });
    const hide = page.getByRole("button", { name: "Hide panels", exact: true });
    if (await hide.isVisible()) await hide.click();
    if (mode !== "Schematic") {
      await selectView(page, mode);
      const fit = page
        .getByRole("group", { name: "Camera", exact: true })
        .getByRole("button", { name: "Fit circuit", exact: true });
      await expect(fit).toBeEnabled({ timeout: 30_000 });
      await fit.click();
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose()
                .anim,
          ),
        )
        .toBe(false);
    } else await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
    const preview = page.getByRole("status", { name: "Wire connection", exact: true });
    const original = await observed(page);
    let end = await drag(
      page,
      await point(page, mode, "b", "o"),
      await point(page, mode, "wide", "i0"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "width-mismatch");
    await expect(preview).toHaveAttribute("data-wire-target", "wide:i0");
    await expect(preview).toHaveAttribute("data-wire-tone", "invalid");
    await expect(preview).toContainText("This wire carries 1 bit but the pin takes 8 bits.");
    await expect(preview).toContainText("Use a Splitter");
    if (mode === "Schematic") {
      await expect(page.locator(".wire-draft")).toHaveAttribute("data-wire-tone", "invalid");
      await expect(
        page
          .locator('[data-part-of="wide"][data-pin="i0"]')
          .locator("..")
          .locator(".pin-halo.target"),
      ).toHaveAttribute("data-wire-tone", "invalid");
    }
    await evidence(page, info, `mismatch-${mode.toLowerCase()}`);
    await end();
    expect(await observed(page)).toEqual(original);
    await expect(page.locator(".cs-part-quick")).toHaveCount(0);

    end = await drag(
      page,
      await point(page, mode, "b", "o"),
      await point(page, mode, "a", "o"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "same-direction");
    await expect(preview).toContainText("Both ports are outputs. Choose an input port.");
    await end();
    expect(await observed(page)).toEqual(original);

    end = await drag(
      page,
      await point(page, mode, "b", "o"),
      await point(page, mode, "relay", "i0"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "replace");
    await expect(preview).toContainText(
      "Replaces SIGNAL A · Output. Undo restores the previous connection.",
    );
    await evidence(page, info, `replacement-${mode.toLowerCase()}`);
    await page.keyboard.press("Escape");
    await end();
    await expect(preview).toHaveCount(0);
    expect(await observed(page)).toEqual(original);

    end = await drag(
      page,
      await point(page, mode, "b", "o"),
      await point(page, mode, "relay", "i0"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "replace");
    await end();
    await expect
      .poll(async () => (await observed(page)).project.circuits.main!.wires[0]!.from.part)
      .toBe("b");
    expect((await observed(page)).past).toBe(original.past + 1);
    await undo(page);
    expect((await observed(page)).project).toEqual(original.project);

    end = await drag(
      page,
      await point(page, mode, "b", "o"),
      await point(page, mode, "logic", "i0"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    await expect(preview).toHaveAttribute("data-wire-tone", "ready");
    await expect(preview).toContainText("SIGNAL B · Output (1 bit) → LOGIC · A (1 bit)");
    await evidence(page, info, `valid-${mode.toLowerCase()}`);
    await end();
    await expect
      .poll(async () => (await observed(page)).project.circuits.main!.wires.length)
      .toBe(2);
    let valid = await observed(page);
    // Dragging backwards from a free input uses the same normalized output → input edit.
    end = await drag(
      page,
      await point(page, mode, "logic", "i1"),
      await point(page, mode, "a", "o"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    await expect(preview).toContainText("SIGNAL A · Output (1 bit) → LOGIC · B (1 bit)");
    await end();
    await expect
      .poll(
        async () =>
          (await observed(page)).project.circuits.main!.wires.find(
            (entry) => entry.to.part === "logic" && entry.to.pin === "i1",
          )?.from.part,
      )
      .toBe("a");
    await undo(page);
    expect((await observed(page)).project).toEqual(valid.project);
    valid = await observed(page);
    end = await drag(
      page,
      await point(page, mode, "logic", "o"),
      await point(page, mode, "logic", "i1"),
      touch,
    );
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    await page.keyboard.press("Escape");
    await end();
    expect(await observed(page)).toEqual(valid);

    if (mode === "Schematic") {
      const wire = valid.project.circuits.main!.wires.find((entry) => entry.to.part === "logic")!;
      const scene = buildScene(valid.project.circuits.main!, valid.project);
      const geometry = scene.wireById.get(wire.id)!;
      let longest = 0,
        middle = geometry.px[0]!;
      for (let index = 1; index < geometry.px.length; index++) {
        const a = geometry.px[index - 1]!,
          b = geometry.px[index]!;
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        if (length > longest) {
          longest = length;
          middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }
      }
      const at = await page
        .locator(".cv-top > g")
        .first()
        .evaluate((element, point) => {
          const p = new DOMPoint(point.x, point.y).matrixTransform(
            (element as SVGGElement).getScreenCTM()!,
          );
          return { x: p.x, y: p.y };
        }, middle);
      if (touch) await page.touchscreen.tap(at.x, at.y);
      else await page.mouse.click(at.x, at.y);
      const handle = page.locator(`[data-wire="${wire.id}"][data-wire-end="to"]`);
      await expect(handle).toBeVisible();
      const box = (await handle.boundingBox())!;
      end = await drag(
        page,
        { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        await point(page, mode, "logic", "i1"),
        touch,
      );
      await expect(preview).toHaveAttribute("data-wire-status", "connect");
      await expect(preview).not.toContainText("Replaces");
      await end();
      await expect
        .poll(
          async () =>
            (await observed(page)).project.circuits.main!.wires.find(
              (entry) => entry.id === wire.id,
            )!.to.pin,
        )
        .toBe("i1");
      await undo(page);
      expect((await observed(page)).project).toEqual(valid.project);
      const canvas = (await page.locator(".cv-top").boundingBox())!;
      if (touch) await page.touchscreen.tap(canvas.x + 30, canvas.y + 30);
      else await page.mouse.click(canvas.x + 30, canvas.y + 30);
      expect((await observed(page)).selection).toEqual([]);
      end = await drag(
        page,
        await point(page, mode, "b", "o"),
        { x: canvas.x + 70, y: canvas.y + canvas.height - 170 },
        touch,
      );
      await end();
      await expect(page.locator(".cs-part-quick")).toBeVisible();
      const beforeQuick = await observed(page);
      const search = page.locator(".cs-part-quick").getByRole("combobox");
      await search.fill("not");
      await search.press("Enter");
      await expect(page.locator(".cs-part-quick")).toHaveCount(0);
      const afterQuick = await observed(page);
      expect(afterQuick.project.circuits.main!.parts).toHaveLength(beforeQuick.project.circuits.main!.parts.length + 1);
      expect(afterQuick.project.circuits.main!.wires).toHaveLength(beforeQuick.project.circuits.main!.wires.length + 1);
      expect(afterQuick.past).toBe(beforeQuick.past + 1);
      await undo(page);
      expect((await observed(page)).project).toEqual(valid.project);
    }
    // The idle circuit stays quiet; the active wire preview owns its explanation space.
    const dense = structuredClone(fixture);
    dense.id = "dense-wire-preview";
    dense.name = "A clear connection in a larger circuit";
    dense.circuits.main!.parts.push(
      ...Array.from({ length: 4 }, (_, index) => ({
        id: `extra${index}`,
        kind: "buf" as const,
        x: index * 12,
        y: 22,
        rot: 0 as const,
        props: { bits: 1 },
      })),
    );
    await page.getByRole("button", { name: "Home", exact: true }).click();
    const denseChooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Open file", exact: true }).click();
    await (await denseChooser).setFiles({
      name: "dense-wire-preview.forge.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(dense)),
    });
    if (mode !== "Schematic") {
      await selectView(page, mode);
      const fit = page.getByRole("group", { name: "Camera", exact: true })
        .getByRole("button", { name: "Fit circuit", exact: true });
      await expect(fit).toBeEnabled({ timeout: 30_000 });
      await fit.click();
      await expect.poll(() => page.evaluate(() => (
        window as unknown as { __forge3d: { pose(): { anim: boolean } } }
      ).__forge3d.pose().anim)).toBe(false);
    } else {
      await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
    }
    await expect(page.locator(".cs-signal-focus-hint:visible, .cs-signal3d-context-hint:visible")).toHaveCount(0);
    await expectNoSignalTraffic(page, mode);
    const denseOriginal = await observed(page);
    end = await drag(page, await point(page, mode, "b", "o"), await point(page, mode, "wide", "i0"), touch);
    await expect(preview).toHaveAttribute("data-wire-status", "width-mismatch");
    await expect(page.locator(".cs-signal-focus-hint:visible, .cs-signal3d-context-hint:visible")).toHaveCount(0);
    await expectNoSignalTraffic(page, mode);
    await evidence(page, info, `dense-mismatch-${mode.toLowerCase()}`);
    await page.keyboard.press("Escape");
    await end();
    await expect(preview).toHaveCount(0);
    expect(await observed(page)).toEqual(denseOriginal);
    await expect(page.locator(".cs-signal-focus-hint:visible, .cs-signal3d-context-hint:visible")).toHaveCount(0);
    await expectNoSignalTraffic(page, mode);
    expect(errors).toEqual([]);
  });
