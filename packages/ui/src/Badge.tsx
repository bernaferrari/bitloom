import type { JSX } from "solid-js";
import { splitProps } from "solid-js";

export type BadgeProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "live" | "success" | "warn";
};

export function Badge(props: BadgeProps) {
  const [local, rest] = splitProps(props, ["variant", "class", "children"]);
  const className = () =>
    [
      "cs-badge",
      local.variant === "live" ? "cs-badge--live" : "",
      local.variant === "success" ? "cs-badge--success" : "",
      local.variant === "warn" ? "cs-badge--warn" : "",
      local.class ?? "",
    ]
      .filter(Boolean)
      .join(" ");
  return (
    <span class={className()} {...rest}>
      {local.children}
    </span>
  );
}
