import { splitProps, type JSX } from "solid-js";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "soft"
  | "ghost"
  | "destructive";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-sm" | "icon-xs";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "cs-btn--primary",
  secondary: "cs-btn--secondary",
  outline: "cs-btn--outline",
  soft: "cs-btn--soft",
  ghost: "cs-btn--ghost",
  destructive: "cs-btn--destructive",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  xs: "cs-btn--xs",
  sm: "cs-btn--sm",
  md: "cs-btn--md",
  lg: "cs-btn--lg",
  "icon-sm": "cs-btn--icon-sm",
  "icon-xs": "cs-btn--icon-xs",
};

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["variant", "size", "class", "children", "disabled"]);
  const variant = () => local.variant ?? "primary";
  const size = () => local.size ?? "md";
  const className = () => {
    return [
      "cs-btn",
      VARIANT_CLASS[variant()],
      SIZE_CLASS[size()],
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
