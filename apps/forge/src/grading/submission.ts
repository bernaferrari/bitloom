import type { Project } from "../model/types";
import { decodeShare, readProject } from "../state/share";
import { MAX_JSON_BYTES, fromBase64Url, type DecodeFailure } from "../state/shareCodec";
import { inflateRaw } from "../state/shareDeflate";

/*
 * A submission is whatever a student can hand in: a .forge.json file, a Forge share link (or just the
 * part after `#/s/`), an older `#c=` link, or a Logisim .circ file. Every path ends in the same
 * validator the editor uses (readProject), and the simulator compiles it before grading starts.
 */

/** Logisim import, from src/interop/logisim/import.ts: injected so the browser bundle need not carry it. */
export type ImportCirc = (xml: string) => { project: Project; report: unknown } | Promise<{ project: Project; report: unknown }>;

export interface LoadedSubmission {
  project: Project;
  format: "forge-json" | "share-link" | "logisim-circ";
  /** What an import changed or dropped, for the student to read. */
  notes: string[];
}

export class SubmissionError extends Error {
  override name = "SubmissionError";
}

const REASONS: Record<DecodeFailure, string> = {
  malformed: "it is damaged or incomplete",
  tooBig: "it is larger than Forge opens",
  newer: "it was made by a newer version of Forge",
};

function fromRead(read: ReturnType<typeof readProject>, what: string): Project {
  if (read.ok) return read.project;
  throw new SubmissionError(`This ${what} can't be opened: ${REASONS[read.reason]}.${read.reason === "malformed" ? " Export it again from Forge." : ""}`);
}

/** Lines from an import report, whatever its exact shape: strings, { message }, or lists of them. */
export function reportNotes(report: unknown): string[] {
  const out: string[] = [];
  const visit = (v: unknown, depth: number) => {
    if (depth > 3 || out.length >= 50) return;
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) for (const x of v) visit(x, depth + 1);
    else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (typeof o.message === "string") out.push(o.message);
      else for (const key of ["warnings", "unsupported", "errors", "notes", "messages"]) if (key in o) visit(o[key], depth + 1);
    }
  };
  visit(report, 0);
  return out;
}

export interface LoadOptions {
  /** Provides the Logisim importer when a .circ arrives (lazily, so it loads only when needed). */
  importCirc?: () => ImportCirc | Promise<ImportCirc>;
}

export async function loadSubmission(text: string, opts: LoadOptions = {}): Promise<LoadedSubmission> {
  const trimmed = text.replace(/^﻿/, "").trim();
  if (!trimmed) throw new SubmissionError("The submission is empty.");

  if (trimmed.startsWith("<")) {
    if (!opts.importCirc) throw new SubmissionError("Logisim .circ files can't be graded here. Open the file in Forge and submit its share link or .forge.json instead.");
    const importer = await opts.importCirc();
    let imported: { project: Project; report: unknown };
    try {
      imported = await importer(trimmed);
    } catch (error) {
      throw new SubmissionError(`This Logisim file can't be read: ${(error as Error).message}`);
    }
    if (!imported?.project) throw new SubmissionError("This Logisim file can't be read: the import produced no circuit.");
    const importErrors = imported.report && typeof imported.report === "object" ? (imported.report as { errors?: unknown }).errors : undefined;
    if (Array.isArray(importErrors) && importErrors.length) throw new SubmissionError(`This Logisim file cannot be graded completely: ${reportNotes(importErrors).join("; ") || "unsupported components or wiring"}. Correct the import errors before grading.`);
    return { project: fromRead(readProject(imported.project), "Logisim file"), format: "logisim-circ", notes: reportNotes(imported.report) };
  }

  if (trimmed.startsWith("{")) {
    let raw: unknown;
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw new SubmissionError("This file is not valid JSON. Export the circuit again from Forge (Download .forge.json).");
    }
    const inner = raw && typeof raw === "object" && (raw as { forgeDemo?: unknown }).forgeDemo === 1 ? (raw as { project: unknown }).project : raw;
    return { project: fromRead(readProject(inner), "file"), format: "forge-json", notes: [] };
  }

  const legacy = /#c=([A-Za-z0-9_-]+)/.exec(trimmed);
  if (legacy) {
    let raw: unknown;
    try {
      raw = JSON.parse(new TextDecoder().decode(inflateRaw(fromBase64Url(legacy[1]!), MAX_JSON_BYTES)));
    } catch {
      throw new SubmissionError("This share link can't be opened: it is damaged or incomplete. Copy the whole link again.");
    }
    const inner = raw && typeof raw === "object" && (raw as { forgeDemo?: unknown }).forgeDemo === 1 ? (raw as { project: unknown }).project : raw;
    return { project: fromRead(readProject(inner), "share link"), format: "share-link", notes: [] };
  }

  const body = /#\/s\/([A-Za-z0-9_-]+)/.exec(trimmed)?.[1] ?? (/^[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : null);
  if (!body) throw new SubmissionError("This is not a Forge file, share link or Logisim .circ file.");
  const decoded = await decodeShare(body);
  if (!decoded.ok) throw new SubmissionError(`This share link can't be opened: ${REASONS[decoded.reason]}.${decoded.reason === "malformed" ? " Copy the whole link again from Forge (Share → Copy link)." : ""}`);
  return { project: decoded.share.project, format: "share-link", notes: [] };
}
