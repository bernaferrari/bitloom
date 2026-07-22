import type { JSX } from "solid-js";
export function Kbd(props: { children?: JSX.Element; class?: string }) {
  return <kbd class={`cs-kbd ${props.class ?? ""}`.trim()}>{props.children}</kbd>;
}
