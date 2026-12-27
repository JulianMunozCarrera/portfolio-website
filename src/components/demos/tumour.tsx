"use client";

import { useState } from "react";

// Dots inside a brain shaped oval, about 2 in 100 marked as tumour
const COLS = 46;
const ROWS = 34;
const dots: { x: number; y: number; tumour: boolean }[] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const x = (c + 0.5) / COLS - 0.5;
    const y = (r + 0.5) / ROWS - 0.5;
    const edge = 0.47 + 0.012 * Math.sin(Math.atan2(y, x) * 9);
    const notch = Math.abs(x) < 0.012 && Math.abs(y) > 0.36;
    if (Math.hypot(x, y) > edge || notch) continue;
    dots.push({ x: c * 10 + 5, y: r * 10 + 5, tumour: Math.hypot((x - 0.19) * 1.1, y + 0.13) < 0.074 });
  }
}
const sick = dots.filter((d) => d.tumour).length;
const share = Math.round((sick / dots.length) * 100);

export function TumourDemo() {
  const [lazy, setLazy] = useState(false);
  return (
    <div className="tumour-demo">
      <svg viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} role="img" aria-label={`A grid of ${dots.length} dots shaped like a brain. ${sick} of them are tumour.`}>
        {dots.map((d) => (
          <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="3.4" className={d.tumour ? (lazy ? "missed" : "tumour") : ""} />
        ))}
      </svg>
      <div className="controls">
        <button type="button" className="button" aria-pressed={lazy} onClick={() => setLazy(!lazy)}>
          {lazy ? "Show the tumour again" : "Answer “no tumour” everywhere"}
        </button>
      </div>
      <p aria-live="polite">
        {lazy
          ? `That answer is right for ${100 - share}% of the dots and finds nothing. This is why I score the model on overlap and not on accuracy.`
          : `Only about ${share} in 100 dots are tumour. Real scans look like this too.`}
      </p>
    </div>
  );
}
