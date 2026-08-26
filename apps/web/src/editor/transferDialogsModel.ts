export function isBackdropClick(target: EventTarget | null, current: EventTarget | null): boolean {
  return target === current;
}

export function importReportHeadline(
  ok: boolean,
  profile: string,
  itemCount: number,
  okLabel: string,
  blockedLabel: string,
): string {
  return `${ok ? okLabel : blockedLabel} · ${profile} · ${itemCount} items`;
}

export function importItemTitle(kind: string, name: string): string {
  return `${kind}: ${name}`;
}

export function importItemLimit(): number {
  return 40;
}

export function importAcceptAttr(): string {
  return ".circ,.xml,text/xml";
}
