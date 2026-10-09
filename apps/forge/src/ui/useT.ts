import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { partBlurb, partLabel, translate } from "../i18n";

export function useT() {
  const locale = useStore(editor, (s) => s.locale);
  return (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars);
}

export function usePartText() {
  const locale = useStore(editor, (s) => s.locale);
  return {
    name: (kind: string, fallback: string) => partLabel(locale, kind, fallback),
    blurb: (kind: string, fallback: string) => partBlurb(locale, kind, fallback),
  };
}

export const tr = (key: string, vars?: Record<string, string | number>) => translate(editor.get().locale, key, vars);
