"use client";

import { useEffect, useRef, useState } from "react";
import goals from "@/data/goals.json";

export function GhostDemo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [goal, setGoal] = useState(0);
  const [frame, setFrame] = useState(goals[0].shot);
  const [playing, setPlaying] = useState(false);
  const [ghosts, setGhosts] = useState(true);
  const clip = goals[goal];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setFrame((f) => Math.min(f + 1, clip.frames.length - 1)), 1000 / clip.fps);
    return () => clearInterval(timer);
  }, [playing, clip]);

  const ended = frame >= clip.frames.length - 1;
  const moving = playing && !ended;

  useEffect(() => {
    const view = canvas.current!;
    const draw = () => {
      const ctx = view.getContext("2d")!;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = view.clientWidth;
      const height = view.clientHeight;
      view.width = width * ratio;
      view.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Zoom in on the half with the goal
      const scale = Math.min(width / 66, height / 72);
      const x = (m: number) => width - (55 - m) * scale;
      const y = (m: number) => height / 2 - m * scale;
      ctx.fillStyle = "#0c5a41";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#0f6449";
      for (let s = -10; s < 10; s += 2) ctx.fillRect(x(s * 5.25), 0, 5.25 * scale, height);
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1.5;
      const box = (x0: number, h: number) => ctx.strokeRect(x(x0), y(h), (52.5 - x0) * scale, h * 2 * scale);
      ctx.strokeRect(x(-52.5), y(34), 105 * scale, 68 * scale);
      box(36, 20.16);
      box(47, 9.16);
      ctx.strokeRect(x(52.5), y(3.66), 2 * scale, 7.32 * scale);
      ctx.beginPath();
      ctx.arc(x(0), y(0), 9.15 * scale, 0, 7);
      ctx.moveTo(x(0), y(34));
      ctx.lineTo(x(0), y(-34));
      ctx.stroke();

      const now = clip.frames[frame];
      const size = Math.max(5, scale * 0.95);
      const dot = (px: number, py: number, r: number) => {
        ctx.beginPath();
        ctx.arc(x(px / 10), y(py / 10), r, 0, 7);
      };
      if (ghosts) {
        for (let i = 0; i < now.d.length; i += 2) {
          ctx.strokeStyle = "rgba(255,255,255,.8)";
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(x(now.d[i] / 10), y(now.d[i + 1] / 10));
          ctx.lineTo(x(now.g[i] / 10), y(now.g[i + 1] / 10));
          ctx.stroke();
          ctx.setLineDash([]);
          dot(now.g[i], now.g[i + 1], size);
          ctx.fillStyle = "rgba(255,255,255,.22)";
          ctx.fill();
          ctx.stroke();
        }
      }
      for (let i = 0; i < now.d.length; i += 2) {
        dot(now.d[i], now.d[i + 1], size);
        ctx.fillStyle = "#1d1330";
        ctx.fill();
      }
      for (let i = 0; i < now.a.length; i += 2) {
        dot(now.a[i], now.a[i + 1], size);
        ctx.fillStyle = "#ffb52e";
        ctx.fill();
      }
      dot(now.b[0], now.b[1], size * 0.5);
      ctx.fillStyle = "#fff";
      ctx.fill();
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(view);
    return () => watch.disconnect();
  }, [clip, frame, ghosts]);

  function press() {
    if (moving) return setPlaying(false);
    if (ended || !playing) setFrame(ended || frame === clip.shot ? 0 : frame);
    setPlaying(true);
  }

  function choose(next: number) {
    setPlaying(false);
    setGoal(next);
    setFrame(goals[next].shot);
  }

  return (
    <div className="ghost-demo">
      <canvas ref={canvas} role="img" aria-label={`${clip.label}. Attackers in yellow, defenders in dark purple, ghosts as white rings.`} />
      <div className="controls">
        <button type="button" className="button" onClick={press}>{moving ? "Pause" : "Play the goal"}</button>
        <div className="switch" role="group" aria-label="Pick a goal">
          {goals.map((g, i) => (
            <button key={g.label} type="button" aria-pressed={goal === i} onClick={() => choose(i)}>{g.label}</button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={ghosts} onChange={(e) => setGhosts(e.target.checked)} /> Show ghosts
        </label>
      </div>
      <p className="legend">
        <span><i className="attack" />Attack</span>
        <span><i className="defend" />Defenders</span>
        <span><i className="ghost" />Where a typical defender would be</span>
      </p>
    </div>
  );
}
