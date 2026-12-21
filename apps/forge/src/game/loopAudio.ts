// Render a bar once. Playback and WAV export use exactly the same samples.
// Wrap the end of each voice to the start so the last hit can ring over 1.
export const loopRate = 44100;
function drum(voice: number) {
  const wave = new Float32Array(Math.round(loopRate * [0.4, 0.22, 0.085][voice]!));
  let seed = 877,
    before = 0;
  for (let i = 0; i < wave.length; i++) {
    const t = i / loopRate;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const hiss = (noise - before) * 0.5;
    before = noise;
    const attack = Math.min(1, t * 1100);
    const body =
      voice === 0
        ? 0.58 *
          Math.sin(2 * Math.PI * (48 * t + 3.7 * (1 - Math.exp(-42 * t)))) *
          Math.exp(-13 * t)
        : voice === 1
          ? (0.19 * Math.sin(2 * Math.PI * 181 * t) + 0.34 * noise) * Math.exp(-21 * t)
          : hiss * 0.33 * Math.exp(-54 * t);
    wave[i] = attack * body;
  }
  return wave;
}
const drums = [0, 1, 2].map(drum);
export function renderBar(masks: readonly number[], bpm: number) {
  const pcm = new Float32Array(Math.round((loopRate * 240) / bpm));
  masks.forEach((mask, k) => {
    const wave = drums[k]!;
    for (let step = 0; step < 16; step++) {
      if (!(mask & (1 << step))) continue;
      const start = Math.round((pcm.length * step) / 16);
      const velocity = step % 4 === 0 ? 1 : step % 2 === 0 ? 0.87 : 0.7;
      for (let i = 0; i < wave.length; i++) {
        const j = (start + i) % pcm.length;
        pcm[j] = pcm[j]! + wave[i]! * velocity;
      }
    }
  });
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.tanh(pcm[i]!);
  return pcm;
}
export function loopWav(pcm: Float32Array) {
  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  function tag(index: number, text: string) {
    for (let i = 0; i < text.length; i++) view.setUint8(index + i, text.charCodeAt(i));
  }
  tag(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  tag(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, loopRate, true);
  view.setUint32(28, loopRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, pcm.length * 2, true);
  pcm.forEach((sample, i) => view.setInt16(44 + i * 2, Math.round(sample * 32767), true));
  return buffer;
}
