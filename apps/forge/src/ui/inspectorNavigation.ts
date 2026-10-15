import { createContext } from "react";

/** A container may keep its inspection session open for an explicit connection follow.
 * Returning false rejects a stale request; normal canvas selections never use this seam.
 */
export const InspectorNavigationContext = createContext<((partId: string) => boolean) | null>(null);
