import { splitProps, type JSX } from "solid-js";

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline" | "soft" | "secondary" | "destructive";
  size?: "xs" | "sm" | "md" | "lg" | "icon-sm" | "icon-xs" | string;
};

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["variant", "size", "class", "children", "disabled"]);
  const variant = () => local.variant ?? "primary";
  const size = () => local.size ?? "md";
  const className = () => {
    const v = variant();
    const ghostish = v === "ghost" || v === "outline" || v === "soft" || v === "secondary";
    return [
      "cs-btn",
      v === "primary" ? "cs-btn--primary" : "",
      v === "destructive" ? "cs-btn--destructive" : "",
      ghostish ? "cs-btn--ghost" : "",
      size() === "lg" ? "cs-btn--lg" : "",
      size() === "sm" || size() === "xs" ? "cs-btn--sm" : "",
      local.class ?? "",
    ]
      .filter(Boolean)
      .join(" ");
  };

  return (
    <button type="button" class={className()} disabled={local.disabled} {...rest}>
      {local.children}
    </button>
  );
}
