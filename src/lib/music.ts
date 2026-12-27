// Bach plays quietly while you read. Cello Suite No. 1, on guitar.
import bach from "@/data/bach.json";

type Watcher = (string: number) => void;
const watchers = new Set<Watcher>();
const listeners = new Set<() => void>();
const holds = new Set<string>();

let song: HTMLAudioElement | null = null;
let wanted = true;
let playing = false;
let blocked = true;
let frame = 0;
let next = 0;

const tellAll = () => listeners.forEach((tell) => tell());
export const isMusicOn = () => playing;
// True until the browser lets sound start
export const isWaiting = () => wanted && blocked;
export function watchMusic(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}
// Tells the 3D strings which one to move
export function watchNotes(watcher: Watcher) {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
}

// Follows the song and finds the notes that just played
function follow() {
  frame = requestAnimationFrame(follow);
  const now = song!.currentTime;
  // The song went back to the start
  if (next > 0 && bach.notes[next - 1][0] > now + 1) next = 0;
  while (next < bach.notes.length && bach.notes[next][0] <= now) {
    const [at, string] = bach.notes[next++];
    if (now - at < 0.15) watchers.forEach((tell) => tell(string));
  }
}

function update() {
  if (!song) return;
  const play = wanted && holds.size === 0 && !document.hidden;
  if (!play) return song.pause();
  song.play().catch(() => {
    // Not allowed yet. The next click tries again.
  });
}

export function setMusic(play: boolean) {
  wanted = play;
  try {
    localStorage.setItem("music", play ? "on" : "off");
  } catch {}
  update();
  tellAll();
}

// Other sounds on the page can ask for quiet
export function holdMusic(who: string, quiet: boolean) {
  if (quiet) holds.add(who);
  else holds.delete(who);
  update();
}

// Plays right away where the browser allows it. Most wait for the first click, tap or key.
export function startMusic() {
  try {
    wanted = localStorage.getItem("music") !== "off";
  } catch {}
  song = new Audio("/audio/bach.mp3");
  song.loop = true;
  song.preload = wanted ? "auto" : "none";
  const change = () => {
    playing = !song!.paused;
    if (playing) blocked = false;
    cancelAnimationFrame(frame);
    if (playing) follow();
    tellAll();
  };
  song.addEventListener("play", change);
  song.addEventListener("pause", change);

  const events = ["pointerdown", "pointerup", "keydown"] as const;
  const wake = (event: Event) => {
    // The music button looks after itself
    if (event.target instanceof Element && event.target.closest(".music-button")) return;
    if (blocked) update();
  };
  events.forEach((name) => window.addEventListener(name, wake));
  document.addEventListener("visibilitychange", update);
  update();
  tellAll();
  return () => {
    events.forEach((name) => window.removeEventListener(name, wake));
    document.removeEventListener("visibilitychange", update);
    cancelAnimationFrame(frame);
    song?.removeEventListener("play", change);
    song?.removeEventListener("pause", change);
    song?.pause();
    song = null;
    playing = false;
  };
}
