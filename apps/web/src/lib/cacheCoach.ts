/**
 * Cache hierarchy coach — direct-mapped hit/miss intuition (MIT memory opener).
 * Tiny 4-line DM cache; address = tag*4 + index (offset elided).
 */

import type { LocaleId } from "./i18n";

export type CacheLine = {
  index: number;
  valid: boolean;
  tag: number | null;
  /** Last stored block id for teaching (same as tag for this toy) */
  block: number | null;
};

export type CacheAccessResult = {
  addr: number;
  index: number;
  tag: number;
  hit: boolean;
  lines: CacheLine[];
  note: string;
};

export type CacheSnap = {
  lines: CacheLine[];
  last?: { addr: number; hit: boolean; index: number; tag: number } | undefined;
  hits: number;
  misses: number;
  missRate: number;
  amat: number;
  amatBlurb: string;
  blurb: string;
  title: string;
};

const LINES = 4;

export function emptyCacheLines(): CacheLine[] {
  return Array.from({ length: LINES }, (_, index) => ({
    index,
    valid: false,
    tag: null,
    block: null,
  }));
}

export function addrParts(addr: number): { index: number; tag: number } {
  const a = Math.max(0, Math.floor(addr));
  return { index: a % LINES, tag: Math.floor(a / LINES) };
}

/** Default streaming pattern: spatial + one conflict thrash. */
export const CACHE_DEMO_STREAM = [0, 1, 2, 3, 0, 4, 0, 8, 4, 0, 5, 9];

export function accessCache(
  lines: CacheLine[],
  addr: number,
  locale: LocaleId = "en",
): CacheAccessResult {
  const pt = locale === "pt-BR";
  const { index, tag } = addrParts(addr);
  const cur = lines[index]!;
  const hit = cur.valid && cur.tag === tag;
  const next = lines.map((l) => ({ ...l }));
  if (hit) {
    return {
      addr,
      index,
      tag,
      hit: true,
      lines: next,
      note: pt
        ? `HIT linha${index} tag=${tag} — compare casou com linha válida.`
        : `HIT line${index} tag=${tag} — compare matched valid line.`,
    };
  }
  // miss: install line ( compulsory or conflict )
  let reason: string;
  if (!cur.valid) {
    reason = pt ? "miss compulsório — linha fria" : "compulsory miss — cold line";
  } else if (cur.tag !== tag) {
    reason = pt
      ? `miss de conflito — linha${index} tinha tag ${cur.tag}, precisa ${tag}`
      : `conflict miss — line${index} held tag ${cur.tag}, need ${tag}`;
  } else {
    reason = "miss";
  }
  next[index] = { index, valid: true, tag, block: tag };
  return {
    addr,
    index,
    tag,
    hit: false,
    lines: next,
    note: pt
      ? `MISS · ${reason}. Preenche da memória; retry seria hit.`
      : `MISS · ${reason}. Fill from memory, then retry would hit.`,
  };
}

export function cacheStats(
  hits: number,
  misses: number,
  opts?: { hitTime?: number; missPenalty?: number; locale?: LocaleId | undefined },
): { missRate: number; amat: number; amatBlurb: string } {
  const pt = opts?.locale === "pt-BR";
  const h = Math.max(0, hits);
  const m = Math.max(0, misses);
  const total = h + m;
  const missRate = total === 0 ? 0 : m / total;
  const hitTime = opts?.hitTime ?? 1;
  const missPenalty = opts?.missPenalty ?? 20;
  const amat = hitTime + missRate * missPenalty;
  const mr = Math.round(missRate * 1000) / 10;
  const am = Math.round(amat * 100) / 100;
  return {
    missRate,
    amat: am,
    amatBlurb:
      total === 0
        ? pt
          ? "AMAT = hit + missRate×penalidade no Dispositivo Vivo — rode acessos para medir."
          : "AMAT = hit + missRate×penalty on Living Device — run accesses to measure."
        : pt
          ? `AMAT ≈ ${am} ciclos no Dispositivo Vivo (hit=${hitTime}, missRate=${mr}%, penalidade=${missPenalty}).`
          : `AMAT ≈ ${am} cycles on Living Device (hit=${hitTime}, missRate=${mr}%, penalty=${missPenalty}).`,
  };
}

export function buildCacheSnap(opts: {
  lines: CacheLine[];
  hits: number;
  misses: number;
  last?: { addr: number; hit: boolean; index: number; tag: number };
  locale?: LocaleId | undefined;
}): CacheSnap {
  const pt = opts.locale === "pt-BR";
  const statsOpts: { locale?: LocaleId } = {};
  if (opts.locale !== undefined) statsOpts.locale = opts.locale;
  const st = cacheStats(opts.hits, opts.misses, statsOpts);
  let blurb = pt
    ? "Mapeamento direto: o índice escolhe a única linha; o compare de tag decide hit no Dispositivo Vivo."
    : "Direct-mapped: index picks the only line; tag compare decides hit on Living Device.";
  if (opts.last) {
    blurb = opts.last.hit
      ? pt
        ? `Último addr ${opts.last.addr} → HIT @ linha ${opts.last.index} no Dispositivo Vivo (tag ${opts.last.tag}).`
        : `Last addr ${opts.last.addr} → HIT @ line ${opts.last.index} on Living Device (tag ${opts.last.tag}).`
      : pt
        ? `Último addr ${opts.last.addr} → MISS @ linha ${opts.last.index} no Dispositivo Vivo (tag pedida ${opts.last.tag}).`
        : `Last addr ${opts.last.addr} → MISS @ line ${opts.last.index} on Living Device (wanted tag ${opts.last.tag}).`;
  }
  const snap: CacheSnap = {
    lines: opts.lines,
    hits: opts.hits,
    misses: opts.misses,
    missRate: st.missRate,
    amat: st.amat,
    amatBlurb: st.amatBlurb,
    blurb,
    title: pt ? "Cache DM · 4 linhas · hit/miss" : "DM cache · 4 lines · hit/miss",
  };
  if (opts.last !== undefined) snap.last = opts.last;
  return snap;
}

export function isCacheCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  return (
    missionId === "sf.cache-hit" ||
    missionId === "sf.tag-hit" ||
    missionId === "sf.mem-bit" ||
    missionId === "sf.cache-sense" ||
    /cache|mem/i.test(missionId)
  );
}

export function nextDemoAddr(streamIndex: number, stream = CACHE_DEMO_STREAM): {
  addr: number;
  nextIndex: number;
} {
  const i = ((streamIndex % stream.length) + stream.length) % stream.length;
  return { addr: stream[i]!, nextIndex: i + 1 };
}
