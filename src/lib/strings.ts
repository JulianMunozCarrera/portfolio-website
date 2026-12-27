// Guitar sound made in the browser. No audio files needed.

// Open strings as MIDI notes, low E to high E
const OPEN = [40, 45, 50, 55, 59, 64];

let context: AudioContext | null = null;
let output: GainNode | null = null;
const saved = new Map<number, AudioBuffer>();

// Lets every button on the page agree on whether sound is on
let on = false;
const listeners = new Set<() => void>();
function setOn(next: boolean) {
  on = next;
  listeners.forEach((tell) => tell());
}
export const isSoundOn = () => on;
export function watchSound(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

export async function soundOn() {
  if (!context) {
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = 0.5;
    const limiter = context.createDynamicsCompressor();
    output.connect(limiter).connect(context.destination);
  }
  await context.resume();
  setOn(true);
}

export function soundOff() {
  void context?.suspend();
  setOn(false);
}

// Karplus-Strong: loop a short burst of noise and soften it each time
function makeNote(audio: AudioContext, midi: number) {
  const rate = audio.sampleRate;
  const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
  const buffer = audio.createBuffer(1, rate * 3, rate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < period; i++) {
    last = last * 0.5 + (Math.random() * 2 - 1) * 0.5;
    data[i] = last;
  }
  for (let i = period + 1; i < data.length; i++) {
    data[i] = 0.4985 * (data[i - period] + data[i - period - 1]);
  }
  // Fade the end so it never clicks
  for (let i = 0; i < 4000; i++) data[data.length - 1 - i] *= i / 4000;
  return buffer;
}

export function playString(string: number, fret: number, volume = 0.7) {
  if (!context || !output || context.state !== "running") return;
  const midi = OPEN[string] + fret;
  let note = saved.get(midi);
  if (!note) {
    note = makeNote(context, midi);
    saved.set(midi, note);
  }
  const source = context.createBufferSource();
  const gain = context.createGain();
  gain.gain.value = volume;
  source.buffer = note;
  source.connect(gain).connect(output);
  source.start();
}
