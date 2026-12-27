import {
  arrayExamples,
  computerExamples,
  coreCounts,
  datapathExamples,
  designExamples,
  duoExamples,
  graphicsExamples,
  junctionExamples,
  mipsExamples,
  pipelineExamples,
  processors,
  rvExamples,
  starExamples,
  type CoreCount,
  type RVExample,
  type StateCount,
} from "../game/labMarkers";
import type { Project } from "../model/types";
import { lanes, type Lanes } from "../model/vectorLanes";
import { editor, engine, loadProject, stepClock, toast } from "./editor";
import { hasDraft, openWithoutSaving } from "./storage";

type SimpleLab =
  | "catch"
  | "duo"
  | RVExample
  | "design"
  | "hybrid"
  | "pipeline"
  | "datapath"
  | "mips"
  | "processor"
  | "graphics";

export type LabRoute =
  | { screen: SimpleLab }
  | { screen: "rvgpu" | "computer"; width: Lanes }
  | { screen: "cores"; count: CoreCount }
  | { screen: "junction"; count: StateCount; flat: boolean };

type Launch = () => void;
interface Definition {
  screen: LabRoute["screen"];
  parse: (value?: string) => LabRoute | null;
  canonical: (project: Project) => string | undefined;
  prepare: (route: LabRoute) => Promise<Launch>;
}

function simple(
  screen: SimpleLab,
  matches: (p: Project) => boolean,
  prepare: () => Promise<Launch>,
): Definition {
  return {
    screen,
    parse: (value) => (value === undefined ? { screen } : null),
    canonical: (p) => (matches(p) ? "#/" + screen : undefined),
    prepare,
  };
}

function open(project: Project) {
  editor.set({ running: false, slowmo: false, speed: 1 });
  loadProject(openWithoutSaving(project));
}

function seek(first: number) {
  for (let i = 0; i < first; i++) stepClock();
}

function rv(mode: RVExample) {
  return simple(
    mode,
    (p) => rvExamples.get(p) === mode,
    async () => {
      const [{ buildRV, configureRV }, { rvLessons }, { rvExperiment }, { changeDepth }] =
        await Promise.all([
          import("../game/rvHardware"),
          import("../game/rvProgram"),
          import("../game/rvExperiment"),
          import("../game/depth"),
        ]);
      return () => {
        const p =
          mode === "rvstack"
            ? changeDepth(buildRV(rvLessons[5]!.source), 8)
            : mode === "rvdebug"
              ? configureRV(buildRV(rvLessons[1]!.source), { forward: false })
              : buildRV(undefined, 4);
        if (mode === "rvdebug") p.name = "RV32I · Forwarding";
        if (mode === "rvstack") p.name = "RV32I · Recursive sum";
        rvExamples.set(p, mode);
        open(p);
        const { live } = rvExperiment(p);
        seek(
          live.error?.cycle ?? live.calls[2]?.cycle ?? live.trace.findIndex((f) => f.data?.miss),
        );
      };
    },
  );
}

function design(mode: "design" | "hybrid") {
  return simple(
    mode,
    (p) => designExamples.get(p) === mode,
    async () => {
      const [
        { buildPipelineCpu },
        { programPipeline, mixedLoop },
        { changeDepth },
        { hybridCycle },
        { hardwareTrace },
      ] = await Promise.all([
        import("../game/pipelineCpu"),
        import("../game/isaBridge"),
        import("../game/depth"),
        import("../game/architecture"),
        import("../game/pipelineSignals"),
      ]);
      return () => {
        const base = buildPipelineCpu();
        const p = mode === "hybrid" ? programPipeline(changeDepth(base, 8), mixedLoop) : base;
        designExamples.set(p, mode);
        open(p);
        seek(
          mode === "hybrid"
            ? hybridCycle(p)
            : hardwareTrace(p).findIndex((f) => f.events.includes("redirect")),
        );
      };
    },
  );
}

function computer(screen: "computer" | "rvgpu"): Definition {
  return {
    screen,
    parse(value = "16") {
      const width = ([16, 64, 256] as const).find((n) => String(n) === value);
      return (width && { screen, width }) || null;
    },
    canonical(p) {
      if (screen === "rvgpu")
        return rvExamples.get(p) === "rvgpu" ? "#/rvgpu/" + lanes(p) : undefined;
      if (!computerExamples.has(p)) return;
      return lanes(p) === 16 ? "#/computer" : "#/computer/" + lanes(p);
    },
    async prepare(route) {
      if (!("width" in route)) throw Error("Missing graphics width");
      const [{ renderFrame }, build] = await Promise.all([
        import("../game/pixelTrace"),
        screen === "rvgpu"
          ? import("../game/rvGpu").then((m) => () => m.buildRVGraphics(route.width))
          : import("../game/pixelComputer").then(
              (m) => () => m.buildPixelComputer(true, undefined, route.width),
            ),
      ]);
      return () => {
        const p = build();
        if (screen === "rvgpu") rvExamples.set(p, screen);
        open(p);
        renderFrame(p, engine);
      };
    },
  };
}

// Order matters where an example specializes a more general board, e.g. a
// game also carries a vector computer marker and a design may be a pipeline.
const definitions: Definition[] = [
  simple(
    "catch",
    (p) => starExamples.has(p),
    async () => {
      const [{ buildStarCatch }, { startGame }] = await Promise.all([
        import("../game/starCatch"),
        import("../game/starSession"),
      ]);
      return () => {
        const p = buildStarCatch();
        starExamples.add(p);
        open(p);
        startGame(p, engine);
      };
    },
  ),
  simple(
    "duo",
    (p) => duoExamples.has(p),
    async () => {
      const { buildDuo } = await import("../game/duo");
      return () => {
        const p = buildDuo();
        duoExamples.add(p);
        open(p);
      };
    },
  ),
  rv("rvstack"),
  rv("rvdebug"),
  rv("riscv"),
  computer("rvgpu"),
  computer("computer"),
  {
    screen: "cores",
    parse(value = "8") {
      const count = coreCounts.find((n) => String(n) === value);
      return count ? { screen: "cores", count } : null;
    },
    canonical: (p) => (arrayExamples.has(p) ? "#/cores/" + arrayExamples.get(p) : undefined),
    async prepare(route) {
      if (route.screen !== "cores") throw Error("Missing core count");
      const { buildCoreArray, runCoreExperiment } = await import("../game/coreArray");
      return () => {
        open(buildCoreArray(route.count));
        runCoreExperiment(engine, route.count);
      };
    },
  },
  design("design"),
  design("hybrid"),
  simple(
    "pipeline",
    (p) => pipelineExamples.has(p),
    async () => {
      const [{ buildPipelineCpu }, { hardwareTrace }] = await Promise.all([
        import("../game/pipelineCpu"),
        import("../game/pipelineSignals"),
      ]);
      return () => {
        const project = buildPipelineCpu();
        open(project);
        seek(hardwareTrace(project).findIndex((frame) => frame.hold));
      };
    },
  ),
  simple(
    "datapath",
    (p) => datapathExamples.has(p),
    async () => {
      const { buildMipsDatapath } = await import("../game/mipsDatapath");
      return () => open(buildMipsDatapath());
    },
  ),
  simple(
    "mips",
    (p) => mipsExamples.has(p),
    async () => {
      const { buildMips } = await import("../game/mips");
      return () => open(buildMips());
    },
  ),
  simple(
    "processor",
    (p) => processors.has(p),
    async () => {
      const [{ buildProcessor }, { debugCpu, replayInstruction }] = await Promise.all([
        import("../game/processor"),
        import("../cpu8/debugger"),
      ]);
      return () => {
        const p = buildProcessor();
        open(p);
        replayInstruction(engine, p, debugCpu(p, 0).cycles, 0);
      };
    },
  ),
  simple(
    "graphics",
    (p) => graphicsExamples.has(p),
    async () => {
      const { buildGpuProject } = await import("../game/gpuExample");
      return () => {
        const p = buildGpuProject();
        graphicsExamples.add(p);
        open(p);
      };
    },
  ),
  {
    screen: "junction",
    parse(value = "20") {
      const match = /^(5|10|20)(\/gates)?$/.exec(value);
      return match
        ? { screen: "junction", count: Number(match[1]) as StateCount, flat: !!match[2] }
        : null;
    },
    canonical(p) {
      const j = junctionExamples.get(p);
      return j && "#/junction/" + j.count + (j.flat ? "/gates" : "");
    },
    async prepare(route) {
      if (route.screen !== "junction") throw Error("Missing junction count");
      const { buildJunction } = await import("../game/junction");
      return () => open(buildJunction(route.count, route.flat, editor.get().locale));
    },
  },
];

const registry = new Map<string, Definition>(definitions.map((d) => [d.screen, d]));
export function parseLabRoute(screen: string, value?: string) {
  return registry.get(screen)?.parse(value) ?? null;
}
export function isLabRoute(route: { screen: string }): route is LabRoute {
  return registry.has(route.screen);
}
export function labPath(project: Project) {
  for (const entry of definitions) {
    const path = entry.canonical(project);
    if (path) return path;
  }
}

// A stale chunk may finish after Back, a second launch, or the first real edit
// of an example. Build *after* this check so it cannot even reset the simulator.
let generation = 0;
export function cancelLabLaunch() {
  generation++;
}
export async function openLabRoute(
  route: LabRoute,
  apply: (launch: Launch) => void = (launch) => launch(),
) {
  const id = ++generation;
  const { project, screen } = editor.get();
  const draft = hasDraft(project);
  const hash = location.hash;
  const current = () =>
    id === generation &&
    hash === location.hash &&
    editor.get().screen === screen &&
    editor.get().project === project &&
    hasDraft(project) === draft;
  try {
    const launch = await registry.get(route.screen)!.prepare(route);
    if (!current()) return false;
    apply(launch);
    return true;
  } catch (error) {
    if (current()) {
      console.error("Unable to open lab", error);
      toast("Could not open this example. Check your connection and try again.", "warn");
    }
    return false;
  }
}
