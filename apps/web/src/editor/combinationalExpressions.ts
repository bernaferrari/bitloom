type Cube = { bits: string; terms: Set<number> };

function combine(a: string, b: string): string | null {
  let difference = -1;
  for (let bit = 0; bit < a.length; bit += 1) {
    if (a[bit] === b[bit]) continue;
    if (difference !== -1 || a[bit] === "-" || b[bit] === "-") return null;
    difference = bit;
  }
  return difference < 0 ? null : `${a.slice(0, difference)}-${a.slice(difference + 1)}`;
}

/** Prime implicants with essential coverage, then a deterministic greedy cover. */
export function booleanExpression(inputs: readonly string[], ones: readonly number[]): string {
  if (!ones.length) return "0";
  if (ones.length === 2 ** inputs.length) return "1";
  let cubes: Cube[] = ones.map((term) => ({
    bits: term.toString(2).padStart(inputs.length, "0"),
    terms: new Set([term]),
  }));
  const primes = new Map<string, Cube>();
  while (cubes.length) {
    const used = new Set<number>();
    const next = new Map<string, Cube>();
    for (let left = 0; left < cubes.length; left += 1) {
      for (let right = left + 1; right < cubes.length; right += 1) {
        const bits = combine(cubes[left]!.bits, cubes[right]!.bits);
        if (!bits) continue;
        used.add(left);
        used.add(right);
        const cube = next.get(bits) ?? { bits, terms: new Set<number>() };
        for (const term of [...cubes[left]!.terms, ...cubes[right]!.terms]) cube.terms.add(term);
        next.set(bits, cube);
      }
    }
    cubes.forEach((cube, index) => {
      if (!used.has(index)) primes.set(cube.bits, cube);
    });
    cubes = [...next.values()];
  }
  const remaining = new Set(ones);
  const chosen = new Map<string, Cube>();
  const cover = (cube: Cube) => {
    chosen.set(cube.bits, cube);
    for (const term of cube.terms) remaining.delete(term);
  };
  for (const term of ones) {
    const candidates = [...primes.values()].filter((cube) => cube.terms.has(term));
    if (candidates.length === 1) cover(candidates[0]!);
  }
  while (remaining.size) {
    const ranked = [...primes.values()]
      .map((cube) => ({
        cube,
        coverage: [...cube.terms].filter((term) => remaining.has(term)).length,
      }))
      .sort((a, b) => b.coverage - a.coverage || a.cube.bits.localeCompare(b.cube.bits));
    const best = ranked[0];
    if (!best || !best.coverage) break;
    cover(best.cube);
  }
  return [...chosen.values()]
    .map(({ bits }) =>
      bits
        .split("")
        .flatMap((bit, index) => {
          if (bit === "-") return [];
          const label = inputs[index]!;
          const name = /^[\p{L}_][\p{L}\p{N}_]*$/u.test(label)
            ? label
            : `"${label.replaceAll('"', '\\"')}"`;
          return [bit === "0" ? `¬${name}` : name];
        })
        .join(" ∧ "),
    )
    .map((term) => (chosen.size > 1 ? `(${term})` : term))
    .join(" ∨ ");
}
