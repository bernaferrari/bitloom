import { expect, it } from "vitest";
import { LOCALES, type Text } from "../i18n";
import { LEVELS } from "./levels";
import { NODES } from "./research";

const missing = (text: Text) => LOCALES.filter(({ id }) => !(text as Record<string, string | undefined>)[id]).map((l) => l.id);

it("gives every puzzle a title and instructions in every language", () => {
  const gaps = LEVELS.flatMap((l) => [...missing(l.title).map((id) => `${l.id} title ${id}`), ...missing(l.story).map((id) => `${l.id} story ${id}`)]);
  expect(gaps).toEqual([]);
  expect(NODES.filter((n) => n.kind === "level").flatMap((n) => missing(n.title).map((id) => `${n.ref} map ${id}`))).toEqual([]);
});

it("keeps every pin and signal name in the translated instructions", () => {
  const names = (s: string) => new Set(s.match(/\b(?:[A-Z]{2,}\d?|[A-Z]\d?)\b/g) ?? []);
  const lost = LEVELS.flatMap((l) => {
    const pins = [...l.inputs, ...l.outputs].map((io) => io.label).filter((p) => names(l.story.en!).has(p));
    return LOCALES.flatMap(({ id }) => pins.filter((p) => !(l.story as Record<string, string>)[id]!.includes(p)).map((p) => `${l.id} ${id} ${p}`));
  });
  expect(lost).toEqual([]);
});
