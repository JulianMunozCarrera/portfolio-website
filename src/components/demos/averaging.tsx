"use client";

import { useEffect, useRef, useState } from "react";

const POINTS = 300;
const MOST = 200;

// Same noise every time, so only the slider changes the line
function makeSums() {
  let a = 7;
  const next = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  const noise = () => Math.sqrt(-2 * Math.log(next())) * Math.cos(6.283 * next());
  const sums: Float32Array[] = [];
  let total = new Float32Array(POINTS);
  for (let t = 0; t < MOST; t++) {
    total = total.map((v) => v + noise());
    sums.push(total);
  }
  return sums;
}

export function AveragingDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sums = useRef<Float32Array[] | null>(null);
  const [trials, setTrials] = useState(1);

  useEffect(() => {
    const view = canvas.current!;
    sums.current ??= makeSums();
    const sum = sums.current[trials - 1];
    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = view.clientWidth;
      const height = view.clientHeight;
      view.width = width * ratio;
      view.height = height * ratio;
      const ctx = view.getContext("2d")!;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const color = getComputedStyle(view).color;
      ctx.strokeStyle = color;
      ctx.lineJoin = "round";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < POINTS; i++) {
        const ms = (i / POINTS) * 1000;
        const dip = -0.8 * Math.exp(-(((ms - 400) / 80) ** 2));
        const value = sum[i] / trials + dip;
        ctx.lineTo((i / (POINTS - 1)) * width, height * 0.42 - value * height * 0.13 * (1 + trials / 80));
      }
      ctx.stroke();
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(view);
    return () => watch.disconnect();
  }, [trials]);

  return (
    <div className="averaging-demo">
      <canvas ref={canvas} role="img" aria-label={`Average of ${trials} fake brain recordings`} />
      <label>
        Average {trials} {trials === 1 ? "recording" : "recordings"}
        <input type="range" min="1" max={MOST} value={trials} onChange={(e) => setTrials(Number(e.target.value))} />
      </label>
      <p>{trials < 25 ? "Drag right. There is a brain response hiding in there." : "The dip near 400 ms is the N400, what the brain does when a word does not fit."}</p>
    </div>
  );
}
