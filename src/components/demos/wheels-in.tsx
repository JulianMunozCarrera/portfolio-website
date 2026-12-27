"use client";

import { useState } from "react";
import { planBump, type BumpPlan } from "@/lib/wheels-in/bump";
import { newEmergency, seedDay } from "@/lib/wheels-in/seed";
import type { BoardState, Case } from "@/lib/wheels-in/types";

const NOW = 9 * 60 + 40;
const OPEN = 7 * 60;
const CLOSE = 20 * 60;
// These ids give three different emergencies
const EMERGENCY_IDS = ["E6", "E11", "E8"];

function morning(): BoardState {
  const day = seedDay(12);
  const cases: Record<string, Case> = {};
  for (const c of day.cases) {
    const status = c.end <= NOW ? "wheels_out" : c.start <= NOW ? "incision" : "scheduled";
    cases[c.id] = { ...c, status };
  }
  return { seed: day.seed, rooms: day.rooms, surgeons: day.surgeons, cases };
}

const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const left = (m: number) => `${((m - OPEN) / (CLOSE - OPEN)) * 100}%`;

export function WheelsInDemo() {
  const [board, setBoard] = useState(morning);
  const [sent, setSent] = useState(0);
  const [plan, setPlan] = useState<(BumpPlan & { procedure: string }) | null>(null);

  function send() {
    const emergency = newEmergency(EMERGENCY_IDS[sent]);
    const best = planBump(board, NOW, emergency);
    const cases = { ...board.cases };
    for (const m of best.moves) cases[m.id] = { ...cases[m.id], start: m.start, end: m.end };
    cases[emergency.id] = { ...emergency, roomId: best.roomId, surgeonId: best.surgeonId, start: best.start, end: best.end, plannedStart: best.start };
    setBoard({ ...board, cases });
    setPlan({ ...best, procedure: emergency.procedure });
    setSent(sent + 1);
  }

  function reset() {
    setBoard(morning());
    setPlan(null);
    setSent(0);
  }

  const room = (id: string) => board.rooms.find((r) => r.id === id)?.name;

  return (
    <div className="wheels-demo">
      <div className="board" tabIndex={0} role="region" aria-label="Operating room schedule">
        <div className="hours" aria-hidden="true">
          {[8, 10, 12, 14, 16, 18].map((h) => (
            <span key={h} style={{ left: left(h * 60) }}>{h}:00</span>
          ))}
        </div>
        {board.rooms.map((r) => (
          <div className="room" key={r.id}>
            <span className="room-name">{r.name}</span>
            <div className="lane">
              {Object.values(board.cases)
                .filter((c) => c.roomId === r.id)
                .map((c) => (
                  <div
                    key={c.id}
                    className={`case ${c.priority} ${c.status} ${c.start > c.plannedStart ? "moved" : ""}`}
                    style={{ left: left(c.start), width: `${((c.end - c.start) / (CLOSE - OPEN)) * 100}%` }}
                    title={`${c.procedure}, ${clock(c.start)} to ${clock(c.end)}`}
                  >
                    {c.procedure}
                  </div>
                ))}
              <i className="now" style={{ left: left(NOW) }} />
            </div>
          </div>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="button" onClick={send} disabled={sent >= EMERGENCY_IDS.length}>Send an emergency</button>
        {sent > 0 && <button type="button" className="button quiet" onClick={reset}>Reset the day</button>}
        <p aria-live="polite">
          {plan
            ? `${plan.procedure} goes to ${room(plan.roomId)} at ${clock(plan.start)}. ${plan.casesMoved === 0 ? "Nobody else has to move." : `${plan.casesMoved} ${plan.casesMoved === 1 ? "case moves" : "cases move"} later.`} It checked every room and this one cost the least.`
            : "It is 9:40 in a made up hospital. Every block is a surgery."}
        </p>
      </div>
    </div>
  );
}
