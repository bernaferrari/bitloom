/*
 * File-backed store. Everything lives in memory for fast reads; every mutation is persisted by
 * writing the affected file to a temp name and renaming it over the old one (atomic on POSIX), with
 * writes to the same file serialised through a per-path promise chain. Designed for one process.
 *
 * Layout under FORGE_DATA_DIR:
 *   scores/<order>.json        { [deviceHash]: ScoreEntry }
 *   designs/<order>/<hash>.json  optional circuit attached to a personal best
 *   blueprints/<id>.json       BlueprintRecord (full, including circuits)
 *   likes/<id>.json            string[] of device hashes
 *   saves/<hash>.json          { updatedAt, bytes, data }
 */
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { CircuitStats } from "./validate.js";

export interface ScoreEntry {
  name: string;
  gatesPerLane: number;
  critical: number;
  lanes: number;
  score: number;
  at: number;
  hasDesign: boolean;
}

export interface BlueprintMeta {
  id: string;
  title: string;
  description: string;
  author: string;
  order: string | null;
  root: string;
  stats: CircuitStats;
  createdAt: number;
  /** Device hash of the publisher. Never sent to clients. */
  owner: string;
}

export interface BlueprintRecord extends BlueprintMeta {
  circuits: Record<string, unknown>;
}

export interface SaveRecord {
  updatedAt: number;
  bytes: number;
  data: unknown;
}

/** Device ids are secrets; only their hashes touch the disk or the in-memory indexes. */
export const hashDevice = (device: string) =>
  createHash("sha256").update(`forge-device:${device}`).digest("hex").slice(0, 40);

export const newBlueprintId = () => randomBytes(9).toString("base64url");

export const designScore = (gates: number, critical: number) => Math.max(1, gates) * (critical + 1);

async function readJson<T>(path: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export class Store {
  readonly scores = new Map<string, Map<string, ScoreEntry>>();
  readonly blueprints = new Map<string, BlueprintMeta>();
  readonly likes = new Map<string, Set<string>>();
  /** Devices (hashed) with a cloud save → its updatedAt, or null until first read (lazy). */
  readonly saves = new Map<string, number | null>();
  private chains = new Map<string, Promise<void>>();
  private seq = 0;

  constructor(readonly dir: string) {}

  async load() {
    for (const sub of ["scores", "designs", "blueprints", "likes", "saves", "tmp"])
      await mkdir(join(this.dir, sub), { recursive: true });
    // Leftover temp files from a crash are garbage: the rename never happened.
    for (const f of await readdir(join(this.dir, "tmp")))
      await rm(join(this.dir, "tmp", f), { force: true });

    for (const f of await readdir(join(this.dir, "scores"))) {
      if (!f.endsWith(".json")) continue;
      const data = await readJson<Record<string, ScoreEntry>>(join(this.dir, "scores", f));
      if (data) this.scores.set(f.slice(0, -5), new Map(Object.entries(data)));
    }
    for (const f of await readdir(join(this.dir, "blueprints"))) {
      if (!f.endsWith(".json")) continue;
      const rec = await readJson<BlueprintRecord>(join(this.dir, "blueprints", f));
      if (!rec) continue;
      const { circuits: _omit, ...meta } = rec;
      this.blueprints.set(meta.id, meta);
    }
    for (const f of await readdir(join(this.dir, "likes"))) {
      if (!f.endsWith(".json")) continue;
      const id = f.slice(0, -5);
      if (!this.blueprints.has(id)) continue; // blueprint was removed by a moderator
      const arr = await readJson<string[]>(join(this.dir, "likes", f));
      if (arr) this.likes.set(id, new Set(arr));
    }
    for (const f of await readdir(join(this.dir, "saves")))
      if (f.endsWith(".json")) this.saves.set(f.slice(0, -5), null);
  }

  /**
   * Atomic write: temp file in the same filesystem, then rename. Serialised per target path.
   * `rel` is relative to the data dir; the classroom store (classStore.ts) writes through here too.
   */
  write(rel: string, body: string): Promise<void> {
    const target = join(this.dir, rel);
    const prev = this.chains.get(target) ?? Promise.resolve();
    const next = prev
      .catch(() => undefined)
      .then(async () => {
        const tmp = join(
          this.dir,
          "tmp",
          `${process.pid}-${++this.seq}-${randomBytes(4).toString("hex")}`,
        );
        await writeFile(tmp, body, { mode: 0o600 });
        await rename(tmp, target);
      });
    this.chains.set(target, next);
    void next.finally(() => {
      if (this.chains.get(target) === next) this.chains.delete(target);
    });
    return next;
  }

  /** Wait for every queued write (used on shutdown and in tests). */
  async flush() {
    await Promise.allSettled(this.chains.values());
  }

  /* ---------- Scores ---------- */

  board(order: string) {
    return this.scores.get(order);
  }

  async putScore(order: string, dev: string, entry: ScoreEntry, design: unknown | undefined) {
    let m = this.scores.get(order);
    if (!m) this.scores.set(order, (m = new Map()));
    m.set(dev, entry);
    const writes = [
      this.write(join("scores", `${order}.json`), JSON.stringify(Object.fromEntries(m))),
    ];
    if (design !== undefined) {
      await mkdir(join(this.dir, "designs", order), { recursive: true });
      writes.push(this.write(join("designs", order, `${dev}.json`), JSON.stringify(design)));
    }
    await Promise.all(writes);
  }

  /** Rename a player everywhere their score appears (keeps leaderboards consistent). */
  async renameScores(dev: string, name: string) {
    const writes: Promise<void>[] = [];
    for (const [order, m] of this.scores) {
      const e = m.get(dev);
      if (e && e.name !== name) {
        e.name = name;
        writes.push(
          this.write(join("scores", `${order}.json`), JSON.stringify(Object.fromEntries(m))),
        );
      }
    }
    await Promise.all(writes);
  }

  /* ---------- Blueprints ---------- */

  async putBlueprint(rec: BlueprintRecord) {
    await this.write(join("blueprints", `${rec.id}.json`), JSON.stringify(rec));
    const { circuits: _omit, ...meta } = rec;
    this.blueprints.set(rec.id, meta);
  }

  async getBlueprint(id: string): Promise<BlueprintRecord | null> {
    if (!this.blueprints.has(id)) return null;
    return readJson<BlueprintRecord>(join(this.dir, "blueprints", `${id}.json`));
  }

  async setLike(id: string, dev: string, like: boolean) {
    let s = this.likes.get(id);
    if (!s) this.likes.set(id, (s = new Set()));
    const had = s.has(dev);
    if (like === had) return s.size;
    if (like) s.add(dev);
    else s.delete(dev);
    await this.write(join("likes", `${id}.json`), JSON.stringify([...s]));
    return s.size;
  }

  /* ---------- Cloud saves ---------- */

  async getSave(dev: string): Promise<SaveRecord | null> {
    if (!this.saves.has(dev)) return null;
    const rec = await readJson<SaveRecord>(join(this.dir, "saves", `${dev}.json`));
    if (rec) this.saves.set(dev, rec.updatedAt);
    return rec;
  }

  /** updatedAt of the stored save, or null when there is none. */
  async saveVersion(dev: string): Promise<number | null> {
    const v = this.saves.get(dev);
    if (v === undefined) return null;
    if (v !== null) return v;
    return (await this.getSave(dev))?.updatedAt ?? null;
  }

  /** `raw` is the already-validated JSON text of the save; we embed it without re-serialising. */
  async putSave(dev: string, raw: string, updatedAt: number) {
    const body = `{"updatedAt":${updatedAt},"bytes":${Buffer.byteLength(raw)},"data":${raw}}`;
    this.saves.set(dev, updatedAt);
    await this.write(join("saves", `${dev}.json`), body);
  }

  /** The stored save file verbatim ({updatedAt, bytes, data}) — served without re-parsing 2 MB. */
  async getSaveRaw(dev: string): Promise<string | null> {
    if (!this.saves.has(dev)) return null;
    try {
      return await readFile(join(this.dir, "saves", `${dev}.json`), "utf8");
    } catch {
      return null;
    }
  }

  async deleteSave(dev: string) {
    const had = this.saves.delete(dev);
    await this.remove(join("saves", `${dev}.json`));
    return had;
  }

  async deleteBlueprint(id: string) {
    this.blueprints.delete(id);
    this.likes.delete(id);
    await Promise.all([
      this.remove(join("blueprints", `${id}.json`)),
      this.remove(join("likes", `${id}.json`)),
    ]);
  }

  /** Delete through the same per-path chain so it cannot race a pending write. */
  remove(rel: string): Promise<void> {
    const target = join(this.dir, rel);
    const next = (this.chains.get(target) ?? Promise.resolve())
      .catch(() => undefined)
      .then(() => rm(target, { force: true }));
    this.chains.set(target, next);
    void next.finally(() => {
      if (this.chains.get(target) === next) this.chains.delete(target);
    });
    return next;
  }
}
