// Plays real guitar notes, all saved in one sound file

// The open strings as note numbers: E A D G B E
const OPEN = [40, 45, 50, 55, 59, 64];
// Every note in the file, each one 2.6 seconds long
const RECORDED = [40, 41, 43, 45, 46, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69];
const SLOT = 2.6;
const FIRST = 0.025;

let context: AudioContext | null = null;
let output: AudioNode | null = null;
let notes: AudioBuffer | null = null;
let file: Promise<ArrayBuffer> | null = null;

// Load the sounds early so the first note is on time
export function loadStrings() {
  file ??= fetch("/audio/strings.mp3").then((answer) => {
    if (!answer.ok) throw new Error("The guitar sounds did not load");
    return answer.arrayBuffer();
  });
  file.catch(() => (file = null));
  return file;
}

// Makes a soft echo, like playing in a small hall
function makeRoom(audio: AudioContext) {
  const length = Math.round(audio.sampleRate * 1.8);
  const buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last += (Math.random() * 2 - 1 - last) * 0.35;
      data[i] = last * Math.exp((-5.5 * i) / length) * Math.min(1, i / 600);
    }
  }
  return buffer;
}

// Browsers need a click before they allow sound
export async function soundOn() {
  if (!context) {
    context = new AudioContext();
    const limiter = context.createDynamicsCompressor();
    const room = context.createConvolver();
    room.buffer = makeRoom(context);
    const wet = context.createGain();
    wet.gain.value = 0.25;
    limiter.connect(context.destination);
    limiter.connect(room).connect(wet).connect(context.destination);
    output = limiter;
  }
  // Start sound before loading, or some phones stay silent
  const ready = context.resume();
  if (!notes) notes = await context.decodeAudioData((await loadStrings()).slice(0));
  await ready;
}

export function playString(string: number, fret: number, volume = 0.7) {
  if (!context || !output || !notes || context.state !== "running") return;
  const midi = OPEN[string] + fret;
  let best = 0;
  RECORDED.forEach((note, i) => {
    if (Math.abs(note - midi) < Math.abs(RECORDED[best] - midi)) best = i;
  });
  const source = context.createBufferSource();
  const gain = context.createGain();
  gain.gain.value = volume;
  source.buffer = notes;
  source.playbackRate.value = 2 ** ((midi - RECORDED[best]) / 12);
  source.connect(gain).connect(output);
  source.start(0, best * SLOT + FIRST, SLOT - 0.1);
}
