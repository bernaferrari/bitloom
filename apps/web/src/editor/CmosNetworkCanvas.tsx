import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { For, createMemo } from "solid-js";
import type { CmosNetwork, Fet } from "../lib/implementationDepth";
import { evalCmosCell } from "../lib/implementationDepth";

/**
 * Teaching schematic of a static CMOS cell (not SPICE geometry).
 */
export function CmosNetworkCanvas(props: {
  cell: CmosNetwork;
  stim?: Record<string, "0" | "1">;
  fets?: Fet[];
  width?: number;
  height?: number;
}) {
  const localeId = () => configuredLocale() as LocaleId;
  const w = () => props.width ?? 280;
  const h = () => props.height ?? 200;
  const fets = () => props.fets ?? props.cell.fets;
  const yVal = createMemo(() => {
    const s = props.stim ?? { A: "0" as const, B: "0" as const };
    return evalCmosCell(props.cell, s);
  });

  // Layout: VDD top rail, GND bottom, output mid-right, inputs left
  const vddY = 28;
  const gndY = () => h() - 28;
  const outX = () => w() - 48;
  const outY = () => h() / 2;
  const inX = 36;

  const pmos = () => fets().filter((f) => f.kind === "pmos");
  const nmos = () => fets().filter((f) => f.kind === "nmos");

  function fetGlyph(f: Fet, i: number, kind: "pmos" | "nmos") {
    const group = kind === "pmos" ? pmos() : nmos();
    const n = Math.max(1, group.length);
    const x = 70 + (i % 2) * 70;
    const y =
      kind === "pmos"
        ? vddY + 36 + Math.floor(i / 2) * 28
        : outY() + 24 + Math.floor(i / 2) * 28;
    const on =
      props.stim &&
      (kind === "nmos"
        ? props.stim[f.gate] === "1"
        : props.stim[f.gate] === "0");
    return { f, x, y, on: !!on };
  }

  return (
    <>

    <div class="space-y-1" data-cmos-network>
      <p class="text-[12px] leading-snug text-muted-foreground" data-cmos-network-tip>
        {t("cmos.networkTip", localeId())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs w-full"
        data-cmos-network-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
          );
        }}
      >
        {t("cmos.networkSupport", localeId())}
      </button>
      <svg
      viewBox={`0 0 ${w()} ${h()}`}
      class="w-full rounded-xl border border-border/60 bg-[#0b1220]"
      data-cmos-canvas="1"
    >
      {/* rails */}
      <line x1="24" y1={vddY} x2={w() - 24} y2={vddY} stroke="#38bdf8" stroke-width="2" />
      <text x="28" y={vddY - 8} fill="#7dd3fc" font-size="10" font-family="var(--cs-mono, monospace)">
        {t("cmos.vdd", localeId())}
      </text>
      <line x1="24" y1={gndY()} x2={w() - 24} y2={gndY()} stroke="#fbbf24" stroke-width="2" />
      <text x="28" y={gndY() + 14} fill="#fcd34d" font-size="10" font-family="var(--cs-mono, monospace)">
        {t("cmos.gnd", localeId())}
      </text>

      {/* output */}
      <circle cx={outX()} cy={outY()} r="10" fill="#34d399" fill-opacity="0.25" stroke="#34d399" />
      <text x={outX() + 14} y={outY() + 4} fill="#a7f3d0" font-size="11" font-family="var(--cs-mono, monospace)">
        Y={yVal()}
      </text>
      <line x1={outX() - 40} y1={outY()} x2={outX() - 10} y2={outY()} stroke="#64748b" stroke-width="1.5" />

      {/* input labels */}
      <For each={props.cell.inputs}>
        {(name, i) => (
          <g>
            <circle cx={inX} cy={50 + i() * 36} r="8" fill="#818cf8" fill-opacity="0.3" stroke="#a5b4fc" />
            <text x={inX - 8} y={50 + i() * 36 - 12} fill="#c7d2fe" font-size="10" font-family="var(--cs-mono, monospace)">
              {name}={props.stim?.[name] ?? "?"}
            </text>
          </g>
        )}
      </For>

      {/* pMOS devices */}
      <For each={pmos()}>
        {(f, i) => {
          const g = fetGlyph(f, i(), "pmos");
          return (
            <g>
              <rect
                x={g.x - 16}
                y={g.y - 12}
                width="32"
                height="24"
                rx="4"
                fill={g.on ? "#0ea5e933" : "#1e293b"}
                stroke={g.on ? "#38bdf8" : "#475569"}
              />
              <text x={g.x - 12} y={g.y + 4} fill="#bae6fd" font-size="9" font-family="var(--cs-mono, monospace)">
                p/{f.gate}
              </text>
              <line x1={g.x} y1={vddY} x2={g.x} y2={g.y - 12} stroke="#38bdf888" stroke-width="1.2" />
              <line x1={g.x} y1={g.y + 12} x2={outX() - 40} y2={outY()} stroke="#38bdf866" stroke-width="1.2" />
            </g>
          );
        }}
      </For>

      {/* nMOS devices */}
      <For each={nmos()}>
        {(f, i) => {
          const g = fetGlyph(f, i(), "nmos");
          return (
            <g>
              <rect
                x={g.x - 16}
                y={g.y - 12}
                width="32"
                height="24"
                rx="4"
                fill={g.on ? "#f59e0b33" : "#1e293b"}
                stroke={g.on ? "#fbbf24" : "#475569"}
              />
              <text x={g.x - 12} y={g.y + 4} fill="#fde68a" font-size="9" font-family="var(--cs-mono, monospace)">
                n/{f.gate}
              </text>
              <line x1={g.x} y1={g.y + 12} x2={g.x} y2={gndY()} stroke="#fbbf2488" stroke-width="1.2" />
              <line x1={g.x} y1={g.y - 12} x2={outX() - 40} y2={outY()} stroke="#fbbf2466" stroke-width="1.2" />
            </g>
          );
        }}
      </For>
    </svg>
    </div>
    </>
  );
}
