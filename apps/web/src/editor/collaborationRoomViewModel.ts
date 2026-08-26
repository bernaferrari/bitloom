export function canCreateInvites(role: string | null | undefined, mode: string): boolean {
  return role === "owner" && mode === "connected";
}

export function isGuestIdentity(kind: string | null | undefined): boolean {
  return kind === "guest";
}

export function isConnectedMode(mode: string): boolean {
  return mode === "connected";
}

export function isErrorMode(mode: string): boolean {
  return mode === "error";
}

export function presenceCountLabel(template: string, count: number): string {
  return template.replace("{count}", String(count));
}
