/** Preserve React’s pixel units when binding a dynamic length through a CSS custom property. */
export function layoutLength(value: string | number | undefined): string | undefined {
  return typeof value === "number" ? `${value}px` : value;
}
