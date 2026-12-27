"use client";

import { useEffect, useRef, useState } from "react";
import { holdMusic } from "@/lib/music";
import { playString, soundOn } from "@/lib/strings";

// Barre chords. Fret for each string, low to high. null means the string is not played.
const CHORDS: { name: string; frets: (number | null)[] }[] = [
  { name: "F", frets: [1, 3, 3, 2, 1, 1] },
  { name: "C", frets: [null, 3, 5, 5, 5, 3] },
  { name: "Dm", frets: [null, 5, 7, 7, 6, 5] },
  { name: "B♭", frets: [null, 1, 3, 3, 3, 1] },
];
const FRETS = 8;
const DOTS = [3, 5, 7];

interface Shake { at: number; x: number }

export function StrumDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shakes = useRef<Shake[]>(Array.from({ length: 6 }, () => ({ at: -1e6, x: 0.7 })));
  const lastY = useRef<number | null>(null);
  const wake = useRef<(string?: number, x?: number) => void>(() => {});
  const [chord, setChord] = useState(0);
  const rest = useRef(0);
  const { frets } = CHORDS[chord];

  useEffect(() => () => {
    clearTimeout(rest.current);
    holdMusic("strum", false);
  }, []);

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
      for (const f of DOTS) {
        ctx.beginPath();
        ctx.arc(((f - 0.5) / FRETS) * neck, height / 2, height * 0.04, 0, 7);
        ctx.fill();
      }
      // One finger flat across the strings
      const barre = Math.min(...frets.filter((f) => f !== null));
      const held = frets.findIndex((f) => f !== null);
      const size = Math.min(15, height * 0.058, (neck / FRETS) * 0.4);
      const top = ((held + 0.5) / 6) * height - size;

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
        if (frets[s] !== null && frets[s] !== barre) {
          ctx.fillStyle = "#ffb52e";
          ctx.beginPath();
          ctx.arc(((frets[s]! - 0.5) / FRETS) * neck, y, size, 0, 7);
          ctx.fill();
        }
      }
      ctx.fillStyle = "#ffb52e";
      ctx.beginPath();
      ctx.roundRect(((barre - 0.5) / FRETS) * neck - size, top, size * 2, (5.5 / 6) * height + size - top, size);
      ctx.fill();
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
    // The background music waits while you play
    holdMusic("strum", true);
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => holdMusic("strum", false), 5000);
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
        <p>Pick a barre chord to strum it. Then play the strings yourself.</p>
      </div>
    </div>
  );
}
