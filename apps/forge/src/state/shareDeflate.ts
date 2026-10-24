/*
 * A small, dependency-free raw DEFLATE (RFC 1951) for share links, used when the browser has no
 * CompressionStream / DecompressionStream. The encoder is LZ77 with one fixed-Huffman block (about
 * as small as the native encoder for circuit JSON); the decoder reads every block type and stops
 * at `maxBytes`, so a crafted link can never inflate into something huge.
 */

const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

export class InflateError extends Error {}

/* ---------- Decoder ---------- */

interface Huffman {
  counts: Uint16Array;
  symbols: Uint16Array;
}

function huffman(lengths: ArrayLike<number>): Huffman {
  const counts = new Uint16Array(16);
  const symbols = new Uint16Array(lengths.length);
  for (let i = 0; i < lengths.length; i++) counts[lengths[i]!]!++;
  counts[0] = 0;
  const offs = new Uint16Array(16);
  for (let i = 1; i < 16; i++) offs[i] = offs[i - 1]! + counts[i - 1]!;
  for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbols[offs[lengths[i]!]!++] = i;
  return { counts, symbols };
}

let fixedLit: Huffman | null = null;
let fixedDist: Huffman | null = null;
function fixedTables() {
  if (!fixedLit || !fixedDist) {
    const lit = new Uint8Array(288);
    lit.fill(8, 0, 144);
    lit.fill(9, 144, 256);
    lit.fill(7, 256, 280);
    lit.fill(8, 280, 288);
    fixedLit = huffman(lit);
    fixedDist = huffman(new Uint8Array(30).fill(5));
  }
  return { lit: fixedLit, dist: fixedDist };
}

export function inflateRaw(src: Uint8Array, maxBytes: number): Uint8Array {
  let pos = 0;
  let bitBuf = 0;
  let bitCount = 0;
  let out = new Uint8Array(Math.min(maxBytes, Math.max(1024, src.length * 6)));
  let len = 0;

  const bits = (n: number) => {
    while (bitCount < n) {
      if (pos >= src.length) throw new InflateError("truncated");
      bitBuf |= src[pos++]! << bitCount;
      bitCount += 8;
    }
    const v = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCount -= n;
    return v;
  };
  const decode = (h: Huffman) => {
    let code = 0;
    let first = 0;
    let index = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const count = h.counts[l]!;
      if (code - count < first) return h.symbols[index + code - first]!;
      index += count;
      first += count;
      first <<= 1;
      code <<= 1;
    }
    throw new InflateError("bad code");
  };
  const ensure = (extra: number) => {
    if (len + extra > maxBytes) throw new InflateError("too big");
    if (len + extra <= out.length) return;
    const next = new Uint8Array(Math.min(maxBytes, Math.max(out.length * 2, len + extra)));
    next.set(out.subarray(0, len));
    out = next;
  };

  let final = 0;
  while (!final) {
    final = bits(1);
    const type = bits(2);
    if (type === 0) {
      bitBuf = 0;
      bitCount = 0;
      if (pos + 4 > src.length) throw new InflateError("truncated");
      const n = src[pos]! | (src[pos + 1]! << 8);
      const nn = src[pos + 2]! | (src[pos + 3]! << 8);
      pos += 4;
      if ((n ^ 0xffff) !== nn) throw new InflateError("bad stored block");
      if (pos + n > src.length) throw new InflateError("truncated");
      ensure(n);
      out.set(src.subarray(pos, pos + n), len);
      len += n;
      pos += n;
      continue;
    }
    let lit: Huffman;
    let dist: Huffman;
    if (type === 1) ({ lit, dist } = fixedTables());
    else if (type === 2) {
      const hlit = bits(5) + 257;
      const hdist = bits(5) + 1;
      const hclen = bits(4) + 4;
      if (hlit > 286 || hdist > 30) throw new InflateError("bad header");
      const cl = new Uint8Array(19);
      for (let i = 0; i < hclen; i++) cl[CL_ORDER[i]!] = bits(3);
      const clh = huffman(cl);
      const lengths = new Uint8Array(hlit + hdist);
      for (let i = 0; i < hlit + hdist; ) {
        const sym = decode(clh);
        if (sym < 16) lengths[i++] = sym;
        else {
          let rep = 0;
          let val = 0;
          if (sym === 16) {
            if (!i) throw new InflateError("bad repeat");
            val = lengths[i - 1]!;
            rep = 3 + bits(2);
          } else if (sym === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          if (i + rep > hlit + hdist) throw new InflateError("bad repeat");
          lengths.fill(val, i, i + rep);
          i += rep;
        }
      }
      lit = huffman(lengths.subarray(0, hlit));
      dist = huffman(lengths.subarray(hlit));
    } else throw new InflateError("bad block");

    for (;;) {
      const sym = decode(lit);
      if (sym < 256) {
        ensure(1);
        out[len++] = sym;
      } else if (sym === 256) break;
      else {
        const li = sym - 257;
        if (li >= 29) throw new InflateError("bad length");
        const n = LEN_BASE[li]! + bits(LEN_EXTRA[li]!);
        const di = decode(dist);
        if (di >= 30) throw new InflateError("bad distance");
        const d = DIST_BASE[di]! + bits(DIST_EXTRA[di]!);
        if (d > len) throw new InflateError("bad distance");
        ensure(n);
        for (let k = 0; k < n; k++, len++) out[len] = out[len - d]!;
      }
    }
  }
  return out.slice(0, len);
}

/* ---------- Encoder (LZ77 + fixed Huffman) ---------- */

const reverse = (code: number, n: number) => {
  let r = 0;
  for (let i = 0; i < n; i++) {
    r = (r << 1) | (code & 1);
    code >>>= 1;
  }
  return r;
};

export function deflateRaw(src: Uint8Array): Uint8Array {
  const out: number[] = [];
  let buf = 0;
  let count = 0;
  const put = (v: number, n: number) => {
    buf |= v << count;
    count += n;
    while (count >= 8) {
      out.push(buf & 255);
      buf >>>= 8;
      count -= 8;
    }
  };
  // Huffman codes go most-significant bit first, into an LSB-first stream.
  const code = (c: number, n: number) => put(reverse(c, n), n);
  const literal = (sym: number) => {
    if (sym < 144) code(0x30 + sym, 8);
    else if (sym < 256) code(0x190 + sym - 144, 9);
    else if (sym < 280) code(sym - 256, 7);
    else code(0xc0 + sym - 280, 8);
  };
  const match = (length: number, distance: number) => {
    let li = 28;
    while (LEN_BASE[li]! > length) li--;
    literal(257 + li);
    if (LEN_EXTRA[li]) put(length - LEN_BASE[li]!, LEN_EXTRA[li]!);
    let di = 29;
    while (DIST_BASE[di]! > distance) di--;
    code(di, 5);
    if (DIST_EXTRA[di]) put(distance - DIST_BASE[di]!, DIST_EXTRA[di]!);
  };

  put(1, 1); // final block
  put(1, 2); // fixed Huffman
  const WINDOW = 32768;
  const head = new Int32Array(1 << 15).fill(-1);
  const prev = new Int32Array(src.length);
  const hash = (i: number) => ((src[i]! << 10) ^ (src[i + 1]! << 5) ^ src[i + 2]!) & 0x7fff;
  const insert = (i: number) => {
    if (i + 2 >= src.length) return;
    const h = hash(i);
    prev[i] = head[h]!;
    head[h] = i;
  };
  let i = 0;
  while (i < src.length) {
    let bestLen = 0;
    let bestDist = 0;
    if (i + 2 < src.length) {
      let cand = head[hash(i)]!;
      const max = Math.min(258, src.length - i);
      for (let chain = 0; cand >= 0 && i - cand <= WINDOW && chain < 96; chain++) {
        if (src[cand + bestLen] === src[i + bestLen]) {
          let l = 0;
          while (l < max && src[cand + l] === src[i + l]) l++;
          if (l > bestLen) {
            bestLen = l;
            bestDist = i - cand;
            if (l === max) break;
          }
        }
        cand = prev[cand]!;
      }
    }
    if (bestLen >= 3) {
      match(bestLen, bestDist);
      for (let k = 0; k < bestLen; k++) insert(i + k);
      i += bestLen;
    } else {
      literal(src[i]!);
      insert(i);
      i++;
    }
  }
  literal(256);
  if (count) out.push(buf & 255);
  return Uint8Array.from(out);
}
