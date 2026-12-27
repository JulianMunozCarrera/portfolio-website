"use client";

import { useEffect, useRef, useState } from "react";
import { playString, soundOn } from "@/lib/strings";

// Fret for each string, low to high. null means the string is not played.
const CHORDS: { name: string; frets: (number | null)[] }[] = [
  { name: "Em", frets: [0, 2, 2, 0, 0, 0] },
  { name: "C", frets: [null, 3, 2, 0, 1, 0] },
  { name: "G", frets: [3, 2, 0, 0, 0, 3] },
  { name: "D", frets: [null, null, 0, 2, 3, 2] },
];
const FRETS = 5;

interface Shake { at: number; x: number }

export function StrumDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shakes = useRef<Shake[]>(Array.from({ length: 6 }, () => ({ at: -1e6, x: 0.7 })));
  const lastY = useRef<number | null>(null);
  const wake = useRef<(string?: number, x?: number) => void>(() => {});
  const [chord, setChord] = useState(0);
  const { frets } = CHORDS[chord];

  useEffect(() => {
    const view = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    function draw() {
      const now = performance.now();
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = view.clientWidth;
      const height = view.clientHeight;
      if (view.width !== Math.round(width * ratio) || view.height !== Math.round(height * ratio)) {
        view.width = Math.round(width * ratio);
        view.height = Math.round(height * ratio);
      }
      const ctx = view.getContext("2d")!;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = "#2a0d0c";
      ctx.fillRect(0, 0, width, height);
      const neck = width * 0.62;
      ctx.fillStyle = "#c98a52";
      for (let f = 1; f <= FRETS; f++) ctx.fillRect((f / FRETS) * neck, 0, 3, height);
      ctx.fillStyle = "rgba(255,233,196,.32)";
      ctx.beginPath();
      ctx.arc((2.5 / FRETS) * neck, height / 2, height * 0.045, 0, 7);
      ctx.fill();

      let busy = false;
      // High string on the bottom, like looking down at your own guitar
      for (let s = 0; s < 6; s++) {
        const y = ((s + 0.5) / 6) * height;
        const { at, x } = shakes.current[s];
        const age = (now - at) / 1000;
        const power = still ? 0 : Math.exp(-age * 1.7);
        if (power > 0.01) busy = true;
        const from = ((frets[s] ?? 0) / FRETS) * neck;
        const swing = Math.sin(age * (70 + s * 9)) * power * height * 0.045;
        const silent = frets[s] === null;
        ctx.strokeStyle = silent ? "rgba(255,233,196,.28)" : power > 0.02 ? `rgb(255 ${Math.round(200 + power * 40)} ${Math.round(140 + power * 60)})` : s < 3 ? "#d8a066" : "#eadfce";
        ctx.lineWidth = 5 - s * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(from, y);
        const span = width - from;
        const peak = from + span * Math.min(0.92, Math.max(0.08, (x * width - from) / span));
        for (let px = 0; px <= span; px += 8) {
          const here = from + px;
          const shape = here < peak ? (here - from) / (peak - from) : (width - here) / (width - peak);
          ctx.lineTo(here, y + swing * Math.sin((shape * Math.PI) / 2));
        }
        ctx.lineTo(width, y);
        ctx.stroke();
        if (frets[s]) {
          ctx.fillStyle = "#ffb52e";
          ctx.beginPath();
          ctx.arc(((frets[s]! - 0.5) / FRETS) * neck, y, Math.min(15, height * 0.058), 0, 7);
          ctx.fill();
        }
      }
      frame = busy ? requestAnimationFrame(draw) : 0;
    }

    wake.current = (string, x = 0.7) => {
      if (string !== undefined) shakes.current[string] = { at: performance.now(), x };
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    const watch = new ResizeObserver(() => wake.current());
    watch.observe(view);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [frets]);

  function hit(string: number, x: number, shape = frets) {
    const fret = shape[string];
    if (fret === null) return;
    playString(string, fret, 0.6);
    wake.current(string, x);
  }

  async function pick(next: number) {
    setChord(next);
    await soundOn();
    for (let s = 0; s < 6; s++) setTimeout(() => hit(s, 0.76, CHORDS[next].frets), s * 38);
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const y = ((event.clientY - box.top) / box.height) * 6 - 0.5;
    const x = (event.clientX - box.left) / box.width;
    const before = lastY.current;
    lastY.current = y;
    if (before === null) return;
    for (let s = 0; s < 6; s++) if ((before - s) * (y - s) < 0) hit(s, x);
  }

  return (
    <div className="strum-demo">
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Guitar strings with the ${CHORDS[chord].name} chord held down`}
        onPointerMove={(e) => e.pointerType !== "touch" && move(e)}
        onPointerLeave={() => (lastY.current = null)}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - box.left) / box.width;
          const string = Math.min(5, Math.floor(((e.clientY - box.top) / box.height) * 6));
          void soundOn().then(() => hit(string, x));
        }}
      />
      <div className="controls">
        {CHORDS.map((c, i) => (
          <button key={c.name} type="button" className="button" aria-pressed={chord === i} onClick={() => void pick(i)}>
            {c.name}
          </button>
        ))}
        <p>Pick a chord to strum it. Then play the strings yourself.</p>
      </div>
    </div>
  );
}
