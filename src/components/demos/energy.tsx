"use client";

import { useState } from "react";
import days from "@/data/energy.json";

const NAMES: Record<string, { name: string; note: string }> = {
  "2025-04-16": { name: "Normal day", note: "April 16, 2025. All 24 hours landed inside the range." },
  "2025-06-23": { name: "Heat wave", note: "June 23, 2025. It hit 35.5 °C and 16 of 24 hours landed above the range." },
  "2025-12-24": { name: "Christmas Eve", note: "December 24, 2025. It is not an official holiday, so the model expected a normal Wednesday." },
};
const shown = Object.keys(NAMES).map((day) => days.find((d) => d.day === day)!);
const LOW = 12000;
const HIGH = 25500;
const x = (h: number) => 36 + (h / 23) * 556;
const y = (mw: number) => 230 - ((mw - LOW) / (HIGH - LOW)) * 215;
const line = (values: number[]) => values.map((v, h) => `${h ? "L" : "M"}${x(h).toFixed(1)} ${y(v).toFixed(1)}`).join("");

export function EnergyDemo() {
  const [pick, setPick] = useState(1);
  const [open, setOpen] = useState(false);
  const day = shown[pick];
  const info = NAMES[day.day];
  const band = `${line(day.high)}${[...day.low].reverse().map((v, i) => `L${x(23 - i).toFixed(1)} ${y(v).toFixed(1)}`).join("")}Z`;

  return (
    <div className="energy-demo">
      <svg viewBox="0 0 600 262" role="img" aria-label={`Forecast range for ${info.name}${open ? ", with what really happened" : ""}`}>
        {[15000, 20000, 25000].map((v) => (
          <g key={v}>
            <line x1="36" x2="592" y1={y(v)} y2={y(v)} className="grid" />
            <text x="0" y={y(v) + 4}>{v / 1000}</text>
          </g>
        ))}
        {[0, 6, 12, 18].map((h) => <text key={h} x={x(h)} y="254">{h}:00</text>)}
        <path d={band} className="band" />
        <path d={line(day.mid)} className="mid" />
        {open && <path key={day.day} d={line(day.real)} className="real" pathLength="1" />}
      </svg>
      <div className="controls">
        <div className="switch" role="group" aria-label="Pick a day">
          {shown.map((d, i) => (
            <button key={d.day} type="button" aria-pressed={pick === i} onClick={() => { setPick(i); setOpen(false); }}>{NAMES[d.day].name}</button>
          ))}
        </div>
        <button type="button" className="button" onClick={() => setOpen(!open)}>{open ? "Hide what happened" : "Show what happened"}</button>
      </div>
      <p aria-live="polite">{open ? info.note : "The band is the model's range for each hour, in gigawatts. Would you trust it?"}</p>
    </div>
  );
}
