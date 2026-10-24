import { useMemo, useSyncExternalStore } from "react";
import { isaVersion, onIsaChange } from "./persist";
import { isaFor } from "./store";

/** The instruction set saved for a CPU: the same object until any set is saved again. */
export function useIsa(cpu: string, instrBits?: number) {
  const version = useSyncExternalStore(onIsaChange, isaVersion);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => isaFor(cpu, instrBits), [cpu, instrBits, version]);
}
