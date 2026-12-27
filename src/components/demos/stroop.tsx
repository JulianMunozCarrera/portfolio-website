"use client";

import { useRef, useState } from "react";

const INKS = [
  { name: "Red", hex: "#c22a24" },
  { name: "Green", hex: "#0b7a52" },
  { name: "Blue", hex: "#2454c4" },
];
const ROUNDS = 12;

interface Trial { word: number; ink: number }
interface Answer { match: boolean; right: boolean; ms: number }

function makeTrial(round: number): Trial {
  const ink = Math.floor(Math.random() * 3);
  // Half the words match their colour, half do not
  return { ink, word: round % 2 ? ink : (ink + 1 + Math.floor(Math.random() * 2)) % 3 };
}

const average = (list: Answer[]) => Math.round(list.reduce((sum, a) => sum + a.ms, 0) / list.length);

function result(answers: Answer[]) {
  const right = answers.filter((a) => a.right);
  const same = right.filter((a) => a.match);
  const clash = right.filter((a) => !a.match);
  if (!same.length || !clash.length) return "Not enough right answers to compare. Try again, a bit slower.";
  const gap = average(clash) - average(same);
  return `${right.length} of ${ROUNDS} right. ${average(same)} ms when the word matched, ${average(clash)} ms when it did not. ${gap > 0 ? `The clash cost you ${gap} ms.` : "The clash did not slow you down this time, which is rare."}`;
}

export function StroopDemo() {
  const [trial, setTrial] = useState<Trial | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const shownAt = useRef(0);
  const done = answers.length === ROUNDS;

  function show(round: number, now: number) {
    setTrial(makeTrial(round));
    shownAt.current = now;
  }

  function begin(now: number) {
    setAnswers([]);
    show(0, now);
  }

  function answer(ink: number, now: number) {
    if (!trial) return;
    const next = [...answers, { match: trial.word === trial.ink, right: ink === trial.ink, ms: now - shownAt.current }];
    setAnswers(next);
    if (next.length < ROUNDS) show(next.length, now);
    else setTrial(null);
  }

  return (
    <div className="stroop-demo">
      <div className="word">
        {trial ? (
          <strong style={{ color: INKS[trial.ink].hex }}>{INKS[trial.word].name}</strong>
        ) : (
          <p aria-live="polite">{done ? result(answers) : "Press the colour of the ink, not the word. 12 quick rounds."}</p>
        )}
      </div>
      <div className="controls">
        {trial ? (
          INKS.map((ink, i) => (
            <button key={ink.name} type="button" className="button" onClick={(e) => answer(i, e.timeStamp)}>{ink.name}</button>
          ))
        ) : (
          <button type="button" className="button" onClick={(e) => begin(e.timeStamp)}>{done ? "Try again" : "Start"}</button>
        )}
      </div>
    </div>
  );
}
