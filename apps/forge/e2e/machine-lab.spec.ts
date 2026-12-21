import { test, expect, type Page } from "@playwright/test";

async function open(page: Page, route: string) {
  await page.goto("/#/" + route);
  const compact = page.locator("[data-machine-popup] > button");
  if (page.viewportSize()!.width < 1100) await compact.click();
  return page.locator("[data-machine-lab]");
}

test("CPU steps, jumps to the last register write and traces an ALU result", async ({ page }) => {
  const lab = await open(page, "processor");
  await expect(lab).toContainText("5 cycles match");
  const rows = lab.locator("[data-rows] button");
  await rows.nth(2).click();
  await expect(lab).toContainText("writes 12 to R2");
  await lab.locator("[data-registers] button").nth(0).click();
  await expect(rows.first()).toHaveAttribute("aria-current", "step");
  await rows.nth(2).click();
  await lab.locator("[data-units] button").filter({ hasText: "ALU" }).click();
  const trace = page.locator("[data-output-trace]");
  await expect(trace).toContainText("0x0C");
  await trace.getByRole("button").first().click();
  await expect(trace).toContainText("S = 0 → D0");
});

test("jump to a state and take either branch in both implementations", async ({ page }) => {
  const lab = await open(page, "junction/20");
  for (const n of [5, 10, 20]) {
    await lab.getByText(n + " states", { exact: true }).click();
    await expect(lab.locator("[data-rows] button")).toHaveCount(n);
  }
  await lab.getByText("Gates", { exact: true }).click();
  await lab.getByRole("button", { name: "Go to state 7", exact: true }).click();
  await expect(lab).toContainText("S7 → S7");
  await lab.getByRole("switch").click();
  await expect(lab).toContainText("S7 → S8");
  await lab.getByRole("button", { name: "Step", exact: true }).click();
  await expect(lab).toContainText("S8 → S9");
});

test("choose a GPU pixel and follow the live colour source", async ({ page }) => {
  const lab = await open(page, "graphics");
  await lab.getByText("Draw frame").click();
  await expect(lab).toContainText("256 / 256 written");
  await lab.getByTitle("Pixel 6, 0", { exact: true }).click();
  await expect(lab.locator("[data-link]").last()).toContainText("011");
  await lab.locator("[data-link]").last().click();
  await expect(page.locator("[data-output-trace]")).toContainText("011");
});

test("make, customize and reuse a chip across projects", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "desktop component shelf");
  await page.goto("/#/starter");
  await page.locator("[data-make-chip]").first().click();
  const chipName = page.getByRole("textbox", { name: "Chip name" });
  await chipName.fill("Tiny sum");
  await chipName.press("Enter");
  await page.locator("[data-appearance] summary").click();
  await page.locator("[data-chip-colors] button").nth(2).click();
  await page.getByRole("button", { name: "Place another" }).click();
  await page.mouse.click(650, 182);
  await page.keyboard.press("Escape");
  const chips = page.locator("svg.canvas .kind-chip");
  await expect(chips).toHaveCount(2);
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  await page.getByRole("button", { name: "Import chip" }).click();
  await page.locator("[data-chip-library] button").filter({ hasText: "Tiny sum" }).click();
  await page.mouse.click(650, 380);
  await expect(chips).toHaveCount(1);
  await expect(page.locator(".cs-shelf")).toContainText("Tiny sum");
});

test("Mini MIPS follows actual writes through a loop and into a reused bank", async ({ page }) => {
  const lab = await open(page, "mips");
  const rows = lab.locator("[data-rows] button");
  await expect(page.locator("svg.canvas [data-illustrated]")).toHaveCount(4);
  await expect(page.locator("svg.canvas [data-stage-art]")).toHaveCount(4);
  await rows.nth(4).click();
  await expect(lab).toContainText("Branch taken");
  await expect(page.locator("svg.canvas [data-part=execute]")).toContainText("Taken");
  await expect(page.locator("svg.canvas [data-part=data]")).toContainText("Idle");
  await lab.locator("[data-primary]").click();
  await expect(lab.locator("[data-mips-effect]")).toContainText("5 + 4 = 9");
  await expect(page.locator("[data-stage-art=operation]")).toContainText("5 + 4 = 9");
  await rows.nth(5).click();
  const memory = lab.locator("[data-memory-words] button");
  await expect(memory.locator("b")).toHaveText("0");
  await expect(memory.locator("em")).toHaveText("15");
  await lab.locator("[data-primary]").click();
  await expect(memory.locator("b")).toHaveText("15");
  await expect(memory.locator("em")).toHaveText("—");
  await rows.nth(7).click();
  const regs = lab.locator("[data-registers] button");
  await expect(regs.last()).toContainText("15");
  await lab.getByRole("button", { name: "Previous instruction" }).click();
  await expect(regs.last()).toContainText("0");
  await expect(lab.locator("[data-mips-effect]")).toContainText("Load 15");
  await regs.nth(1).click();
  await expect(page.locator("svg.canvas [data-part=r1].selected")).toBeInViewport();
});

test("a wire exposes the live word and a nested chip exposes its parent inputs", async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width < 1100, "docked debugger");
  const lab = await open(page, "mips");
  const endpoint = async (id: string) => {
    const box = await page
      .locator('svg.canvas [data-part-of="' + id + '"][data-pin="IR"]')
      .boundingBox();
    return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
  };
  const a = await endpoint("fetch"),
    b = await endpoint("bank");
  // The wire is still selectable within the magnetic wiring radius.
  const x = Math.min(a.x + 16, (a.x + b.x) / 2);
  await page.mouse.move(x, a.y);
  await expect(page.locator("[data-wire-route]")).toHaveText("Instruction.IR → Registers.IR");
  const wire = await page.locator("g[data-wire]").first().getAttribute("data-wire");
  await expect(page.locator('[data-flow-direction="' + wire + '"]').first()).toHaveAttribute(
    "transform",
    /rotate\(0\)/,
  );
  await page.mouse.click(x, a.y);
  const word = page.locator("[data-word]");
  await expect(word).toContainText("0x24080005");
  await expect(word).toContainText("JAgABQ==");
  await word.getByLabel("Byte order").selectOption("le");
  await expect(word).toContainText("BQAIJA==");
  await page.mouse.click(x, 115);
  await lab.locator("[data-chip-outputs] summary").click();
  const alu = lab.locator("[data-units] button").filter({ hasText: "Execute" });
  await alu.focus();
  await expect(page.locator('[data-part-preview="execute"]')).toBeVisible();
  await alu.click();
  await expect(page.locator("svg.canvas [data-illustrated]")).toHaveCount(3);
  await page.locator("[data-chip-ports] button").filter({ hasText: "WORD" }).click();
  await expect(word).toContainText("0x24080005");
});

test("number input accepts ASCII, binary and Base64 with live conversion", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "docked inspector");
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  const part = {
    id: "source",
    kind: "number",
    label: "Data",
    x: 0,
    y: 0,
    rot: 0,
    props: { bits: 32 },
  };
  const project = {
    id: "words",
    name: "Words",
    main: "main",
    updatedAt: 1,
    circuits: { main: { id: "main", name: "Main", notes: [], parts: [part], wires: [] } },
  };
  await (
    await chooser
  ).setFiles({
    name: "word.forge.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await page.locator("svg.canvas [data-part=source]").click();
  const format = page.getByLabel("Input format");
  const input = page.getByRole("textbox", { name: "Input value", exact: true });
  const word = page.locator("[data-word]");
  for (const [mode, text, expected] of [
    ["ASCII", "MIPS", "TUlQUw=="],
    ["Binary", "101010", "0x0000002A"],
    ["Base64", "QUJDRA==", "ABCD"],
  ] as const) {
    await format.selectOption(mode);
    await input.fill(text);
    await input.press("Enter");
    await expect(word).toContainText(expected);
  }
  await input.fill("not base64!");
  await input.press("Enter");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(word).toContainText("ABCD");
});

test("the hierarchy follows each concrete register group and searches inside nested chips", async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width < 1100, "docked hierarchy");
  const lab = await open(page, "mips");
  await lab.locator("[data-rows] button").nth(7).click();
  const tree = page.locator("[data-circuit-tree]");
  const openRow = async (name: string) => tree.getByRole("button", { name, exact: true }).click();
  await openRow("Registers");
  await openRow("$8 – $15");
  const ports = page.locator("[data-chip-ports]");
  const word = ports.getByRole("button").filter({ hasText: "R1 · $t1" });
  await expect(word.locator("code")).toHaveText("15");
  await word.hover();
  await expect(page.locator("[data-part-preview=r1]")).toBeVisible();
  await openRow("$16 – $23");
  await expect(
    ports.getByRole("button").filter({ hasText: "R1 · $17" }).locator("code"),
  ).toHaveText("0");
  await openRow("$8 – $15");
  await expect(word.locator("code")).toHaveText("15");
  await openRow("Register control");
  await openRow("Read B");
  await expect(tree.locator("[aria-current]")).toHaveText("Read B");
  const search = page.locator(".cs-shelf input");
  await search.fill("Sign extend");
  await search.press("Enter");
  await expect(ports.locator("h2")).toHaveText("Sign extend");
  await openRow("Mini MIPS");
  await expect(lab.locator("[data-mips-effect]")).toContainText("End of program");
});

test("compact views can inspect the chip hierarchy and return to the processor", async ({
  page,
}) => {
  test.skip(page.viewportSize()!.width >= 1100, "compact hierarchy");
  const lab = await open(page, "mips");
  await lab.locator("[data-units] button").filter({ hasText: "Execute" }).click();
  const popup = page.locator('[data-machine-popup="inside"]');
  await popup.getByRole("button", { name: "Explore" }).click();
  await popup.locator("[data-circuit-tree]").getByRole("button", { name: "Decode" }).click();
  await popup.getByRole("button", { name: "Explore" }).click();
  await expect(popup.locator("[data-chip-ports] h2")).toHaveText("Decode");
  await popup.locator("[data-circuit-tree]").getByRole("button", { name: "Mini MIPS" }).click();
  await expect(page.locator("svg.canvas [data-part=execute]")).toBeVisible();
});

test("follow one register through the hierarchy and reveal the full wiring", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "docked hierarchy");
  const lab = await open(page, "mips");
  const tree = page.locator("[data-circuit-tree]");
  const openChip = async (name: string) => tree.getByRole("button", { name, exact: true }).click();
  const picker = page.getByRole("group", { name: "Follow a signal" });
  const readB = picker.getByRole("button", { name: "Read B" });
  await lab.locator("[data-rows] button").nth(4).click();
  await expect(page.locator("[data-path-muted] [data-part=data]")).toHaveCount(1);
  await lab.locator("[data-primary]").click();
  await openChip("Registers");
  await readB.click();
  await openChip("$8 – $15");
  await expect(readB).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-path-row]")).toContainText("$t0");
  await openChip("Read ports");
  await expect(readB).toHaveAttribute("aria-pressed", "true");
  const caption = page.locator("[data-path-picker] p");
  await expect(caption).toHaveText("Port B reads 4 from $t0 (R0).");
  const ports = page.locator("[data-chip-ports]");
  await expect(ports.locator("details")).not.toHaveAttribute("open");
  await expect(ports.locator("details button")).toHaveCount(10);
  await ports.locator("summary").click();
  await expect(ports.locator("details button").first()).toBeVisible();
  await picker.getByRole("button", { name: "All wires" }).click();
  await expect(page.locator("[data-path-muted]")).toHaveCount(0);
  await expect(ports.locator("details")).toHaveCount(0);
  await expect(page.locator("[data-sheet-toggle]")).toHaveAttribute("aria-expanded", "false");
  await page.locator("[data-sheet-toggle]").click();
  await expect(page.locator("[data-layers] section")).toBeVisible();
  await openChip("Mini MIPS");
  await expect(lab.locator("[data-mips-effect]")).toContainText("5 + 4 = 9");
});

test("drill directly into the selected register and return to the same instruction", async ({
  page,
}) => {
  await page.goto("/#/mips");
  const canvas = page.locator("svg.canvas");
  const picker = page.locator("[data-path-picker]");
  await picker.getByText("All wires").click();
  await expect(canvas.locator("[data-stage-art]")).toHaveCount(0);
  await expect(canvas.locator("[data-part=execute] [data-terminal=TAKE]")).toBeVisible();
  await picker.getByText("Current instruction").click();
  const open = (id: string) => canvas.locator("[data-part=" + id + "] [data-open-package]");
  await open("bank").press("Enter");
  await expect(canvas.locator("[data-register-bank='8']")).toContainText("$t0");
  await open("file1").click();
  await expect(canvas.locator("[data-part=r0] .part-label")).toContainText("$t0");
  await expect(canvas.locator("[data-part=r0] [data-register-word]")).toHaveText("0");
  await picker.getByText("Read B").click();
  await open("read").click();
  await expect(picker.locator("p")).toContainText("$t0 (R0)");
  await page.locator(".crumbs").getByRole("button", { name: "Mini MIPS" }).click();
  await expect(canvas.locator("[data-stage-art=code]")).toContainText("PC 0");
});

test("scrub repeated PCs and follow both uses of the same register", async ({ page }) => {
  const lab = await open(page, "mips");
  const plot = lab.getByRole("slider", { name: "Replay from reset to cycle" });
  await expect(plot).toHaveAttribute("max", "19");
  await plot.press("Home");
  for (let i = 0; i < 5; i++) await plot.press("ArrowRight");
  await expect(lab.locator("[data-mips-effect]")).toContainText("5 + 4 = 9");
  await plot.press("ArrowLeft");
  await expect(lab.locator("[data-mips-effect]")).toContainText("Branch taken");
  await plot.press("ArrowRight");
  if (page.viewportSize()!.width < 1100) await lab.getByRole("button", { name: "Close" }).click();
  const picker = page.locator("[data-path-picker]");
  await picker.getByRole("button", { name: "Trace $t1 on port A" }).click();
  await expect(picker.locator("p")).toHaveText("Port A reads 5 from $t1.");
  await page.locator(".crumbs").getByRole("button", { name: "Mini MIPS" }).click();
  await picker.getByRole("button", { name: "Trace $t1 write" }).click();
  await expect(picker.locator("p")).toHaveText("Write 9 to $t1 on the next rising edge.");
  if (page.viewportSize()!.width >= 1100)
    await expect(page.locator("[data-path-row] code")).toHaveText("5 → 9");
});

test("compare pipeline hazards, follow a writer and inspect a loop iteration", async ({ page }) => {
  await page.goto("/#/mips");
  const openTiming = page.locator("[data-pipeline-open]");
  await openTiming.click();
  const diagram = page.getByRole("dialog", { name: "Pipeline timing" });
  const cycle = diagram.getByRole("slider");
  await expect(cycle).toHaveAttribute("max", "32");
  await diagram.locator('[data-instruction="2"]').click();
  await expect(diagram.locator("[data-timing-detail]")).toContainText("forwarded from #2");
  await diagram.getByRole("button", { name: /forwarded from #2/ }).focus();
  await expect(diagram.locator("[data-transfer]")).toBeVisible();
  await expect(diagram.locator("[data-source] [data-instruction]")).toHaveAttribute(
    "data-instruction",
    "1",
  );
  await diagram.getByRole("checkbox", { name: "Forwarding" }).uncheck();
  await expect(cycle).toHaveAttribute("max", "44");
  await diagram.locator("[data-selected] [data-cell=Wait]").first().click();
  await expect(diagram.locator("[data-action]")).toContainText("waits for $t1");
  await diagram.getByRole("button", { name: /waiting for #2/ }).click();
  await expect(diagram.locator("[data-selected] [data-instruction]")).toHaveAttribute(
    "data-instruction",
    "1",
  );
  await page.keyboard.press("Escape");
  await expect(diagram).toHaveCount(0);
  await openTiming.click();
  await expect(diagram.locator("[data-selected] [data-instruction]")).toHaveAttribute(
    "data-instruction",
    "0",
  );
  await diagram.locator('[data-instruction="5"]').click();
  await expect(diagram.locator("[data-timing-detail]")).toContainText("5 + 4 = 9");
  await diagram.getByRole("button", { name: "Inspect in circuit" }).click();
  await expect(page.locator("[data-stage-art=code]")).toContainText("PC 8");
  await expect(page.locator("[data-stage-art=operation]")).toContainText("5 + 4 = 9");
});

test("replay a hardware load stall, inspect a repeated PC and reach the final array", async ({
  page,
}) => {
  await page.goto("/#/pipeline");
  const scope = page.getByRole("slider", { name: "Inspect hardware cycle" });
  await expect(scope).toHaveValue("52");
  await expect(page.locator("[data-live-stage=decode]")).toContainText("Wait for $t2");
  await scope.press("ArrowRight");
  await expect(page.locator("[data-live-stage=alu]")).toContainText("Bubble");
  await scope.press("ArrowRight");
  await expect(page.locator("[data-live-stage=alu]")).toContainText("= 8");
  await page.locator("[data-scope]").getByRole("button", { name: "Load wait" }).click();
  await expect(scope).toHaveValue("60");
  const lab = page.locator("[data-machine-lab=pipeline]");
  const compact = page.viewportSize()!.width < 1100;
  if (compact) await page.locator("[data-machine-popup] >button").click();
  await lab.getByRole("button", { name: "Program" }).click();
  const add = lab.getByRole("button", { name: "Execute PC 36", exact: true });
  await add.click();
  await expect(lab.locator("[data-hw-controls]")).toContainText("Cycle 62");
  await add.click();
  await expect(lab.locator("[data-hw-controls]")).toContainText("Cycle 70");
  await lab.getByRole("button", { name: "Live state" }).click();
  if (compact) await lab.getByRole("button", { name: "Close" }).click();
  await scope.press("End");
  if (compact) await page.locator("[data-machine-popup] >button").click();
  await expect(lab.getByRole("button", { name: "Next store to byte 28" })).toContainText("36");
  await lab.getByRole("button", { name: "Open Execute stage" }).click();
  await expect(page.locator("[data-path-picker]")).toContainText("Forward A");
  await page.locator("[data-path-picker]").getByText("Forward B").click();
  await expect(page.locator("[data-part=forwardB]")).toBeVisible();
});

test("inspect the load opcode, flip one switch and undo the circuit edit", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "docked inspector");
  await page.goto("/#/pipeline");
  const tree = page.locator("[data-circuit-tree]");
  for (const name of ["Decode", "Operands"])
    await tree.getByRole("button", { name, exact: true }).click();
  const bank = page
    .locator("svg.canvas [data-constant-bank]")
    .filter({ has: page.locator('[data-bank-bit="5"][data-bit-value="1"]') })
    .first();
  await expect(bank).toHaveAttribute("data-const-value", "35");
  await bank.hover();
  await expect(page.locator(".hover-tip")).toContainText("MIPS opcode 35");
  await bank.click();
  await expect(page.locator(".cs-inspector-identity")).toContainText("Load word");
  await expect(page.locator("[data-word] [data-binary]")).toHaveAttribute(
    "aria-label",
    "Binary 100011",
  );
  await bank.locator('[data-bank-bit="0"]').click();
  await expect(bank).toHaveAttribute("data-const-value", "34");
  await expect(bank).not.toContainText("LW");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(bank).toHaveAttribute("data-const-value", "35");
  await page.getByRole("button", { name: "Bit 0 · 1", exact: true }).click();
  await expect(bank).toHaveAttribute("data-const-value", "34");
});

test("a connected gate reveals the contact when you point at its input", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "desktop pointer");
  await page.goto("/#/pipeline");
  for (const name of ["Decode", "Operands"]) {
    await page.locator("[data-circuit-tree]").getByRole("button", { name, exact: true }).click();
  }
  const gate = page.locator("svg.canvas .kind-or[data-part]").first();
  await expect(gate.locator("[data-gate-face]")).toHaveCount(1);
  const id = await gate.getAttribute("data-part");
  const input = page.locator(`svg.canvas [data-part-of="${id}"][data-pin="i0"]`);
  const pad = input.locator("..").locator(".pin[data-connected]");
  await expect(input).toBeVisible();
  await expect(pad).toHaveCount(1);
  await expect(pad).toBeHidden();
  await input.hover();
  await expect(pad).toBeVisible();
  await page.mouse.move(5, 5);
  await expect(pad).toBeHidden();
});

test("tracing DST keeps other contacts flush, readable and available on hover", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "desktop pointer");
  await page.goto("/#/pipeline");
  for (const name of ["Decode", "Operands"]) {
    await page.locator("[data-circuit-tree]").getByRole("button", { name, exact: true }).click();
  }
  await page.getByLabel("Trace output").selectOption("pin/DST");
  const rt = page.locator('svg.canvas [data-part-of="fields"][data-pin="RT"]');
  const rd = page.locator('svg.canvas [data-part-of="fields"][data-pin="RD"]');
  const pad = rt.locator("..").locator(".pin[data-connected]");
  await expect(pad).toHaveCount(1);
  await expect(pad).toBeHidden();
  await expect(rt).toBeVisible();
  await expect(rd.locator("..").locator(".pin[data-connected]")).toBeVisible();
  await expect(page.locator("[data-path-muted]").first()).toHaveCSS("opacity", "1");
  await rt.hover();
  await expect(pad).toBeVisible();
  await expect(rt.locator("..")).toHaveCSS("opacity", "1");
  await page.mouse.move(5, 5);
  await expect(pad).toBeHidden();
  await page.locator("[data-path-picker]").getByText("All wires").click();
  await expect(pad).toBeVisible();
});
