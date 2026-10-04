import { cn } from "@signal-foundry/ui";

const paths: Record<string, string> = {
  "C-INPUT": "M6 12h7m0 0-2.5-2.5M13 12l-2.5 2.5M17 8v8a1 1 0 0 1-1 1h-2",
  "C-OUTPUT": "M18 12H11m0 0 2.5-2.5M11 12l2.5 2.5M7 8v8a1 1 0 0 0 1 1h2",
  "C-LED": "M12 7a5 5 0 0 1 3 9h-6a5 5 0 0 1 3-9Zm-3 9h6v2H9v-2Z",
  "C-CLOCK": "M5 16V8h2l3 5 3-5h2v8h-2v-4.5L10.5 16h-1L7 11.5V16H5Z",
  "C-NOT": "M5 6v12l10-6-10-6Zm11.5 4.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z",
  "C-BUF": "M5 6v12l10-6-10-6Z",
  "C-AND": "M6 6h6c3.3 0 6 2.7 6 6s-2.7 6-6 6H6V6Z",
  "C-NAND":
    "M4.5 7h4.5c2.75 0 5 2.25 5 5s-2.25 5-5 5H4.5V7Zm13 3.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z",
  "C-NOR":
    "M4 7.5c2.4 0 5.2 1.7 7.6 4.5-2.4 2.8-5.2 4.5-7.6 4.5 1.4-2.8 1.4-6.2 0-9Zm11.3 2.9a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z",
  "C-OR": "M5.5 6c3 0 6.5 2 9.5 6-3 4-6.5 6-9.5 6 1.8-3.2 1.8-8.8 0-12Z",
  "C-XOR": "M4 6c1.5 3 1.5 9 0 12M7 6c3 0 6.2 2 9 6-2.8 4-6 6-9 6 1.6-3.2 1.6-8.8 0-12Z",
  "C-XNOR":
    "M4 6c1.5 3 1.5 9 0 12M7 6c3 0 6.2 2 9 6-2.8 4-6 6-9 6 1.6-3.2 1.6-8.8 0-12ZM19.2 12a1.6 1.6 0 1 1 0.01 0",
  "C-MUX2": "M6 6h12l-4 12H6V6Zm12 6h-5",
  "C-TRI": "M5 6v12l10-6-10-6Zm12-1v14",
  "C-PULL": "M12 20v-3m0 0-3-2 6-3-6-3 6-3-3-2m0 0V4",
  "C-VIA": "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  "C-PROBE": "M6 18 18 6m-4.5 0H18v4.5",
  "C-HEXDIG": "M9 6h6M9 18h6M9 6 6 12l3 6M15 6l3 6-3 6",
  "C-SEVEN_SEG": "M9 5h6m-6 7h6m-6 7h6M9 5v7m6-7v7m-6 0v7m6-7v7",
  "C-BITBAR": "M5 8h14v8H5V8Zm4 0v8m6-8v8",
  "C-SCOPE": "M4 6h16v12H4V6Zm2 7 3-4 3 5 3-6 3 4",
  "C-ASSERT": "M6 13l4 4 8-10",
  "C-LABEL": "M5 8h10l4 4-4 4H5V8Z",
  "C-SPEAKER": "M6 10v4h3l4 3V7l-4 3H6Z",
  "C-PIXEL": "M8 8h8v8H8V8Zm4 2.8a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z",
  "C-REGISTER": "M5 6h14v12H5V6Zm0 8h4l2 2 2-2h6",
  "C-COUNTER": "M5 6h14v12H5V6Zm7 9V9.5m0 0-2.5 2.5m2.5-2.5 2.5 2.5",
  "C-SHIFTREG4":
    "M5 6h14v12H5V6Zm1 8h3.5m0 0L8 12.5M9.5 14 8 15.5m5-1.5h3.5m0 0L15 12.5M16.5 14 15 15.5m2-8.5v3",
  "C-DFF": "M5 6h14v12H5V6Zm5 0v12m0-5 3 2-3 2",
  "C-LATCH": "M5 6h14v12H5V6Zm5 0v12m0-5 3 2-3 2",
  "C-TFF": "M5 6h14v12H5V6Zm5 0v12m0-5 3 2-3 2",
  "C-JKFF": "M5 6h14v12H5V6Zm5 0v12m0-5 3 2-3 2",
  "C-SR": "M5 6h14v12H5V6Zm5 0v12m0-5 3 2-3 2",
  "C-ROM4": "M5 6h14v12H5V6Zm0 4h14M9 10v8m6-8v8",
  "C-RAM8": "M5 6h14v12H5V6Zm0 4h14M9 10v8m6-8v8",
  "C-HALFADD": "M7 7h10v10H7V7Zm5 2.5v5M9.5 12h5",
  "C-ADDER": "M7 7h10v10H7V7Zm5 2.5v5M9.5 12h5",
  "C-DEMUX12": "M9 6h6l5 12H4L9 6Z",
  "C-DECODER24": "M9 6h6l5 12H4L9 6Z",
  "C-BUS8-SPLIT4": "M5 12h4l5-5m-5 5 5 5",
  "C-BUS8-CONCAT4": "M5 7l5 5m-5 5 5-5h9",
  "C-BUS8-ADD": "M12 6v12M6 12h12",
  "C-BUS8-SUB": "M6 12h12",
  "C-BUS8-MUL": "M7 7l10 10M17 7 7 17",
  "C-BUS8-DIV":
    "M6 12h12M12 6a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6ZM12 16.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z",
  "C-BUS8-NEG": "M5 12h8m3-5v10m0-10-2 2",
  "C-BUS8-SHL": "M13 7l-5 5 5 5M18 7l-5 5 5 5",
  "C-BUS8-SHR": "M6 7l5 5-5 5M11 7l5 5-5 5",
  "C-BUS8-SAR": "M5 5v14M9 7l5 5-5 5M14 7l5 5-5 5",
  "C-BUS8-POPCOUNT": "M7 6v12M13 6v12M4 10h14M4 14h14M18 17l2-2",
  "C-BUS8-EQ": "M6 9h12M6 15h12",
  "C-BUS8-LT": "M14 7l-6 5 6 5",
  "C-BUS8-RAM16": "M5 6h14v12H5V6Zm0 4h14M9 10v8m6-8v8",
  "C-CODE": "M8 8h8v8H8zM7 10h-1M7 14h-1M18 10h1M18 14h1M10 9.5h4M10 12h3",
};

/** Bus parts reuse their scalar counterpart's glyph (C-BUS8-AND looks like C-AND). */

export function SymbolIcon(props: { typeId: string; class?: string; title?: string }) {
  const d = () =>
    props.typeId === "C-BUS8-MUX"
      ? paths["C-MUX2"]
      : (paths[props.typeId] ??
        paths[props.typeId.replace(/^C-BUS[148]-/, "C-")] ??
        "M7 7h10v10H7z");
  return (
    <svg
      viewBox="0 0 24 24"
      class={cn("size-4 shrink-0", props.class)}
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden={props.title ? undefined : true}
      role={props.title ? "img" : undefined}
    >
      {props.title ? <title>{props.title}</title> : null}
      <path d={d()} />
    </svg>
  );
}
