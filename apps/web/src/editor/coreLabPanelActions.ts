import { uiText as t, type LocaleId } from "../lib/i18n";
import { checkExpect, runProgram, type RunMode, type RunResult } from "../lib/rv32iMini";
import { markCoreLabPass } from "../lib/coreLabGate";
import { coreLabErrorMessage, coreLabMismatchDetail } from "./coreLabPanelModel";

export function applyCoreLabRun(opts: {
  source: string;
  mode: RunMode;
  demo: { id: string; expect?: Record<number, number> | undefined };
  locale: LocaleId;
  onCpi?: ((cpi: number, ipc: number, stalls: number) => void) | undefined;
  onPass?: ((programId: string) => void) | undefined;
}): { result: RunResult | null; error: string | null; passMsg: string | null } {
  try {
    const r = runProgram(opts.source, opts.mode);
    opts.onCpi?.(r.cpi, r.ipc, r.stalls);
    const exp = opts.demo.expect;
    if (!exp) {
      return {
        result: r,
        error: null,
        passMsg: t("core.ranNoExpect", opts.locale).replace("{cpi}", String(r.cpi)),
      };
    }
    const ck = checkExpect(r, exp);
    if (ck.ok) {
      try {
        markCoreLabPass(opts.demo.id);
      } catch {
        /* ignore */
      }
      opts.onPass?.(opts.demo.id);
      return {
        result: r,
        error: null,
        passMsg: t("core.passRegs", opts.locale).replace("{cpi}", String(r.cpi)),
      };
    }
    return {
      result: r,
      error: null,
      passMsg: t("core.failRegs", opts.locale).replace(
        "{detail}",
        coreLabMismatchDetail(ck.mismatches),
      ),
    };
  } catch (e) {
    return { result: null, error: coreLabErrorMessage(e), passMsg: null };
  }
}
