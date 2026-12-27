"use client";

import { useEffect, useRef, useState } from "react";
import data from "@/data/rubato.json";
import { holdMusic } from "@/lib/music";

interface Player {
  audio: AudioContext;
  sources: AudioBufferSourceNode[];
  alone: GainNode;
  both: GainNode;
  startedAt: number;
}

async function load(audio: AudioContext, url: string) {
  const file = await fetch(url);
  if (!file.ok) throw new Error(url);
  return audio.decodeAudioData(await file.arrayBuffer());
}

export function RubatoDemo() {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const [joined, setJoined] = useState(true);
  const [time, setTime] = useState(0);
  const player = useRef<Player | null>(null);

  useEffect(() => () => void player.current?.audio.close(), []);
  useEffect(() => {
    if (state !== "playing" && state !== "loading") return;
    holdMusic("rubato", true);
    return () => holdMusic("rubato", false);
  }, [state]);

  useEffect(() => {
    if (state !== "playing") return;
    let frame = 0;
    const tick = () => {
      const p = player.current;
      if (p) setTime(Math.min(data.seconds, p.audio.currentTime - p.startedAt));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  function stop() {
    void player.current?.audio.close();
    player.current = null;
    setState("idle");
    setTime(0);
  }

  async function play() {
    if (state === "playing") return stop();
    setState("loading");
    const audio = new AudioContext();
    try {
      const [guitar, band] = await Promise.all([load(audio, "/audio/me-alone.mp3"), load(audio, "/audio/me-and-rubato.mp3")]);
      // Both tracks play at once, but only one can be heard
      const tracks = [guitar, band].map((buffer) => {
        const source = audio.createBufferSource();
        const gain = audio.createGain();
        source.buffer = buffer;
        source.connect(gain).connect(audio.destination);
        return { source, gain };
      });
      tracks[0].gain.gain.value = joined ? 0 : 1;
      tracks[1].gain.gain.value = joined ? 1 : 0;
      const startedAt = audio.currentTime + 0.05;
      tracks.forEach((t) => t.source.start(startedAt));
      tracks[1].source.onended = () => player.current?.audio === audio && stop();
      player.current = { audio, sources: tracks.map((t) => t.source), alone: tracks[0].gain, both: tracks[1].gain, startedAt };
      setState("playing");
    } catch {
      void audio.close();
      setState("error");
    }
  }

  function swap(next: boolean) {
    setJoined(next);
    const p = player.current;
    if (!p) return;
    const now = p.audio.currentTime;
    p.alone.gain.setTargetAtTime(next ? 0 : 1, now, 0.03);
    p.both.gain.setTargetAtTime(next ? 1 : 0, now, 0.03);
  }

  const bars = joined ? data.both : data.guitar;
  const at = (time / data.seconds) * bars.length;

  return (
    <div className="rubato-demo">
      <svg viewBox={`0 0 ${bars.length * 4} 200`} preserveAspectRatio="none" aria-hidden="true">
        {bars.map((h, i) => {
          const tall = Math.max(4, h * 380);
          return <rect key={i} x={i * 4} width="2.4" y={100 - tall / 2} height={tall} className={i < at ? "played" : ""} />;
        })}
      </svg>
      <span className="joins" style={{ left: `${(data.joins / data.seconds) * 100}%` }}>
        Rubato joins
      </span>
      <div className="controls">
        <button type="button" className="button" onClick={play} disabled={state === "loading"}>
          {state === "playing" ? "Stop" : state === "loading" ? "Loading" : "Play"}
        </button>
        <div className="switch" role="group" aria-label="What to hear">
          <button type="button" aria-pressed={!joined} onClick={() => swap(false)}>Just me</button>
          <button type="button" aria-pressed={joined} onClick={() => swap(true)}>Me and Rubato</button>
        </div>
      </div>
      {state === "error" && <p role="alert">The audio did not load. Check your connection and press Play again.</p>}
      <p className="note">
        That is me playing, recorded live, and Rubato was never told the chords. Switch while it plays to hear the difference. It was a quick take on my own guitar with low gain, so it can sound a lot better than this.
      </p>
    </div>
  );
}
