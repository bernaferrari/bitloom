import { deflateRaw, inflateRaw } from "./shareDeflate";

/*
 * Bytes on the wire of a share link: [format version][codec][body…], then base64url.
 * Version 1 bodies are UTF-8 JSON, either stored as-is (codec 0) or raw DEFLATE (codec 1).
 * Native CompressionStream is used when the browser has it; the small JS codec otherwise.
 */

export const SHARE_FORMAT = 1;
const CODEC_STORED = 0;
const CODEC_DEFLATE = 1;

/** Longest link body we hand out (characters after `#/s/`): safe in chat apps, mail and classroom tools. */
export const MAX_LINK_CHARS = 32_000;
/** Longest link body we try to read. Anything longer was not made by Forge. */
export const MAX_READ_CHARS = 48_000;
/** A share never unpacks into more JSON than this. */
export const MAX_JSON_BYTES = 4_000_000;

export type DecodeFailure = "malformed" | "tooBig" | "newer";

export class ShareDecodeError extends Error {
  constructor(readonly reason: DecodeFailure) {
    super(reason);
  }
}

export function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function fromBase64Url(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) throw new ShareDecodeError("malformed");
  const bin = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function streamBytes(stream: ReadableStream<Uint8Array>, limit: number): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      void reader.cancel().catch(() => {});
      throw new ShareDecodeError("tooBig");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

const nativeStreams = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";

const streamOf = (bytes: Uint8Array) =>
  new ReadableStream<BufferSource>({
    start(controller) {
      controller.enqueue(bytes as Uint8Array<ArrayBuffer>);
      controller.close();
    },
  });

async function deflate(bytes: Uint8Array, native: boolean): Promise<Uint8Array> {
  if (native) {
    try {
      return await streamBytes(streamOf(bytes).pipeThrough(new CompressionStream("deflate-raw")) as ReadableStream<Uint8Array>, Infinity);
    } catch {
      /* fall through to the JS encoder */
    }
  }
  return deflateRaw(bytes);
}

function inflateJs(bytes: Uint8Array): Uint8Array {
  try {
    return inflateRaw(bytes, MAX_JSON_BYTES);
  } catch (error) {
    throw new ShareDecodeError(error instanceof Error && error.message === "too big" ? "tooBig" : "malformed");
  }
}

async function inflate(bytes: Uint8Array, native: boolean): Promise<Uint8Array> {
  if (native) {
    try {
      return await streamBytes(streamOf(bytes).pipeThrough(new DecompressionStream("deflate-raw")) as ReadableStream<Uint8Array>, MAX_JSON_BYTES);
    } catch (error) {
      if (error instanceof ShareDecodeError) throw error;
      // A browser stream that can't run here is not a broken link: the JS decoder has the last word.
    }
  }
  return inflateJs(bytes);
}

export interface CodecOptions {
  /** Force the JS codec (tests, and browsers without compression streams). */
  native?: boolean;
}

/** JSON-able value → link body. */
export async function encodeShareBody(value: unknown, opts: CodecOptions = {}): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(value));
  const packed = await deflate(json, opts.native ?? nativeStreams());
  const deflated = packed.length < json.length;
  const body = deflated ? packed : json;
  const bytes = new Uint8Array(body.length + 2);
  bytes[0] = SHARE_FORMAT;
  bytes[1] = deflated ? CODEC_DEFLATE : CODEC_STORED;
  bytes.set(body, 2);
  return toBase64Url(bytes);
}

/** Link body → parsed JSON. Throws ShareDecodeError, never anything else. */
export async function decodeShareBody(text: string, opts: CodecOptions = {}): Promise<unknown> {
  if (text.length > MAX_READ_CHARS) throw new ShareDecodeError("tooBig");
  let bytes: Uint8Array;
  try {
    bytes = fromBase64Url(text);
  } catch {
    throw new ShareDecodeError("malformed");
  }
  if (bytes.length < 3) throw new ShareDecodeError("malformed");
  // Small numbers above ours are a later Forge; anything else is noise.
  if (bytes[0]! > SHARE_FORMAT && bytes[0]! < 16 && bytes[1]! < 4) throw new ShareDecodeError("newer");
  if (bytes[0] !== SHARE_FORMAT) throw new ShareDecodeError("malformed");
  const body = bytes.subarray(2);
  let json: Uint8Array;
  if (bytes[1] === CODEC_STORED) json = body;
  else if (bytes[1] === CODEC_DEFLATE) json = await inflate(body, opts.native ?? nativeStreams());
  else throw new ShareDecodeError("malformed");
  if (json.length > MAX_JSON_BYTES) throw new ShareDecodeError("tooBig");
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(json));
  } catch {
    throw new ShareDecodeError("malformed");
  }
}
