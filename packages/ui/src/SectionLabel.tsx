import type { JSX } from "solid-js";

export function SectionLabel(props: { children?: JSX.Element; class?: string }) {
  return <div class={`cs-section-label ${props.class ?? ""}`.trim()}>{props.children}</div>;
}
