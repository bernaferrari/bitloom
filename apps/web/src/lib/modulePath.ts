/** Recursive Foundry navigation: parent → child module stack per project. */

const key = (projectId: string) => `cs:moduleStack:${projectId}`;

export function loadModuleStack(projectId: string): string[] {
  try {
    const raw = sessionStorage.getItem(key(projectId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveModuleStack(projectId: string, stack: string[]): void {
  try {
    sessionStorage.setItem(key(projectId), JSON.stringify(stack));
  } catch {
    /* private mode */
  }
}

/** Push parent before entering child. Dedupes if already top. */
export function pushModuleParent(projectId: string, parentCircuitId: string): string[] {
  const stack = loadModuleStack(projectId);
  if (stack[stack.length - 1] !== parentCircuitId) {
    stack.push(parentCircuitId);
  }
  saveModuleStack(projectId, stack);
  return stack;
}

/** Truncate stack so `circuitId` becomes current (drop everything after it). */
export function navigateModuleStack(
  projectId: string,
  circuitId: string,
  rootId?: string,
): string[] {
  const stack = loadModuleStack(projectId);
  const idx = stack.indexOf(circuitId);
  if (idx >= 0) {
    const next = stack.slice(0, idx);
    saveModuleStack(projectId, next);
    return next;
  }
  // Jumping to root clears stack
  if (rootId && circuitId === rootId) {
    saveModuleStack(projectId, []);
    return [];
  }
  return stack;
}

export function clearModuleStack(projectId: string): void {
  saveModuleStack(projectId, []);
}
