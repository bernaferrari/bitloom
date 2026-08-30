import { Show, type Accessor, type JSX, type Setter } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { accessCache, nextDemoAddr, type CacheLine } from "../lib/cacheCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapCache } from "./labCoachSnaps";
import { LabCoachCacheHeader } from "./LabCoachCacheHeader";

export type LabCoachCacheViewProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  cacheSnap: Accessor<ReturnType<typeof snapCache>>;
  cacheLines: Accessor<CacheLine[]>;
  cacheStream: Accessor<number>;
  setCacheLines: Setter<CacheLine[]>;
  setCacheHits: Setter<number>;
  setCacheMisses: Setter<number>;
  setCacheLast: Setter<{ addr: number; hit: boolean; index: number; tag: number } | undefined>;
  setCacheStream: Setter<number>;
};

export function LabCoachCacheView(p: LabCoachCacheViewProps): JSX.Element {
  return (
    <Show when={p.tab === "cache" && p.cacheSnap()}>
      <div class="text-[12px]" data-cache-coach data-cache-lines>
        <LabCoachCacheHeader {...p} />
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-cache-step
          onClick={() => {
            const step = nextDemoAddr(p.cacheStream());
            p.setCacheStream(step.nextIndex);
            const r = accessCache(p.cacheLines(), step.addr, p.locale);
            p.setCacheLines(r.lines);
            p.setCacheLast({ addr: r.addr, hit: r.hit, index: r.index, tag: r.tag });
            if (r.hit) p.setCacheHits((h) => h + 1);
            else p.setCacheMisses((m) => m + 1);
            p.status(r.note);
          }}
        >
          {t("coach.accessNext", p.locale)}
        </button>
      </div>
    </Show>
  );
}
