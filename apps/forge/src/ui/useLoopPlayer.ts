import { useEffect, useRef, useState } from "react";
import { renderBar, loopRate } from "../game/loopAudio";
import { getVolume } from "./sound";

type Voice = { source: AudioBufferSourceNode; gain: GainNode; epoch: number; duration: number };
function fade(voice: Voice | undefined, now: number) {
  if (!voice) return;
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setTargetAtTime(0, now, 0.004);
  voice.source.stop(now + 0.035);
}

export function useLoopPlayer(masks: number[], bpm: number) {
  const audio = useRef<AudioContext | null>(null);
  const live = useRef<Voice | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [beat, setBeat] = useState(-1);
  function toggle() {
    if (playing) {
      setPlaying(false);
      return;
    }
    try {
      const ctx = (audio.current ??= new AudioContext());
      void ctx.resume().catch(() => {
        setError(true);
        setPlaying(false);
      });
      setPlaying(true);
      setError(false);
    } catch {
      setError(true);
    }
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      void audio.current?.close();
      audio.current = null;
      live.current = undefined;
    };
  }, []);
  const [k = 0, s = 0, h = 0] = masks;
  useEffect(() => {
    const ctx = audio.current;
    if (!ctx) return;
    if (!playing) {
      fade(live.current, ctx.currentTime);
      live.current = undefined;
      setBeat(-1);
      return;
    }
    const samples = renderBar([k, s, h], bpm);
    const buffer = ctx.createBuffer(1, samples.length, loopRate);
    buffer.getChannelData(0).set(samples);
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(ctx.destination);
    // New settings inherit the old bar's position. The audible playhead stays
    // on the same step even when the user changes tempo while performing.
    const now = ctx.currentTime;
    const prev = live.current;
    const phase = prev ? ((now - prev.epoch) / prev.duration) % 1 : 0;
    const offset = phase * buffer.duration;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(getVolume() * 0.72, now + 0.012);
    source.start(now, offset);
    fade(prev, now);
    live.current = { source, gain, epoch: now - offset, duration: buffer.duration };
    let frame = 0;
    function update() {
      const voice = live.current;
      if (!voice || !ctx) return;
      setBeat(Math.floor(((ctx.currentTime - voice.epoch) * 16) / voice.duration) % 16);
      frame = requestAnimationFrame(update);
    }
    update();
    return () => cancelAnimationFrame(frame);
  }, [playing, bpm, k, s, h]);
  return { playing, beat, error, toggle };
}
