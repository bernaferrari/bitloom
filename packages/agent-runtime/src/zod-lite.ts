/** Tiny schema helper so we don't pull full zod yet. */
type Parser<T> = { parse: (v: unknown) => T; optional: () => Parser<T | undefined> };

function fail(msg: string): never {
  throw new Error(msg);
}

export const z = {
  string: (): Parser<string> => ({
    parse: (v) => (typeof v === "string" ? v : fail("expected string")),
    optional() {
      const base = this;
      return {
        parse: (v) => (v === undefined ? undefined : base.parse(v)),
        optional() {
          return this;
        },
      };
    },
  }),
  number: (): Parser<number> => ({
    parse: (v) => (typeof v === "number" && Number.isFinite(v) ? v : fail("expected number")),
    optional() {
      const base = this;
      return {
        parse: (v) => (v === undefined ? undefined : base.parse(v)),
        optional() {
          return this;
        },
      };
    },
  }),
  object: <T extends Record<string, Parser<unknown>>>(shape: T) => ({
    parse(v: unknown): { [K in keyof T]: ReturnType<T[K]["parse"]> } {
      if (!v || typeof v !== "object") fail("expected object");
      const o = v as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      for (const [k, p] of Object.entries(shape)) {
        if (!(k in o) && !isOptional(p)) fail(`missing ${k}`);
        if (k in o || isOptional(p)) out[k] = p.parse(o[k]);
      }
      return out as { [K in keyof T]: ReturnType<T[K]["parse"]> };
    },
  }),
};

function isOptional(p: Parser<unknown>): boolean {
  // optional parsers accept undefined
  try {
    p.parse(undefined);
    return true;
  } catch {
    return false;
  }
}
