"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isMusicOn, setMusic, startMusic, watchMusic } from "@/lib/music";

export function MusicButton() {
  const on = useSyncExternalStore(watchMusic, isMusicOn, () => false);
  useEffect(() => startMusic(), []);

  return (
    <button type="button" className={on ? "music-button on" : "music-button"} onClick={() => setMusic(!on)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 6h20" />
        <path d="M2 12h20" />
        <path d="M2 18h20" />
      </svg>
      <span>{on ? "Stop music" : "Play music"}</span>
    </button>
  );
}
