/** Capacity, independent of the value carried. Bounded logarithmic widths keep large buses routable. */
export function busAppearance(bits: number) {
  const count = Number.isFinite(bits) ? Math.max(1, Math.trunc(bits)) : 1;
  const tier = count <= 1 ? 0 : Math.min(6, Math.ceil(Math.log2(count)));
  return { bits: count, tier, label: `${count}-bit`, stroke: tier ? 2.7 + tier * .35 : 1.8,
    terminalFraction: tier ? .7 + tier * .05 : .6 };
}
