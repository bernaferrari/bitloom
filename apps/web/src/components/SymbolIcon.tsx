import { cn } from "@signal-foundry/ui";

const paths: Record<string, string> = {
  "C-INPUT":
    "M6 12h7m0 0-2.5-2.5M13 12l-2.5 2.5M17 8v8a1 1 0 0 1-1 1h-2",
  "C-OUTPUT":
    "M18 12H11m0 0 2.5-2.5M11 12l2.5 2.5M7 8v8a1 1 0 0 0 1 1h2",
  "C-LED": "M12 7a5 5 0 0 1 3 9h-6a5 5 0 0 1 3-9Zm-3 9h6v2H9v-2Z",
  "C-CLOCK": "M5 16V8h2l3 5 3-5h2v8h-2v-4.5L10.5 16h-1L7 11.5V16H5Z",
  "C-NOT": "M5 6v12l10-6-10-6Zm11.5 4.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z",
  "C-AND": "M6 6h6c3.3 0 6 2.7 6 6s-2.7 6-6 6H6V6Z",
  "C-OR": "M5.5 6c3 0 6.5 2 9.5 6-3 4-6.5 6-9.5 6 1.8-3.2 1.8-8.8 0-12Z",
  "C-XOR":
    "M4 6c1.5 3 1.5 9 0 12M7 6c3 0 6.2 2 9 6-2.8 4-6 6-9 6 1.6-3.2 1.6-8.8 0-12Z",
  "C-XNOR":
    "M4 6c1.5 3 1.5 9 0 12M7 6c3 0 6.2 2 9 6-2.8 4-6 6-9 6 1.6-3.2 1.6-8.8 0-12ZM19.2 12a1.6 1.6 0 1 1 0.01 0",
  "C-REGISTER": "M5 6h14v12H5V6Zm0 8h4l2 2 2-2h6",
  "C-CODE": "M8 8h8v8H8zM7 10h-1M7 14h-1M18 10h1M18 14h1M10 9.5h4M10 12h3",
};

export function SymbolIcon(props: { typeId: string; class?: string; title?: string }) {
  const d = () => paths[props.typeId] ?? "M7 7h10v10H7z";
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
