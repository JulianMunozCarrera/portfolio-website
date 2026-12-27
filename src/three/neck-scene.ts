import * as THREE from "three";
import { passUv, skyFragment, sparkFragment, sparkVertex, stringFragment, stringVertex, waterFragment, woodFragment, woodVertex } from "./shaders";

export const STRINGS = 6;
const NECK_WIDTH = 15;
const NECK_LENGTH = 1500;
const SCALE = 1000;
const GAP = 2.3;

// Real fret spacing: each fret is a 12th of the way to the next octave
export const fretAt = (n: number) => SCALE * (1 - 2 ** (-n / 12));

// Camera stops: start of the neck, then the 3rd, 5th, 7th and 12th fret
const STOPS = [-34, fretAt(3) - 60, fretAt(5) - 60, fretAt(7) - 60, fretAt(12) - 70];

export interface NeckScene {
  // progress goes from 0 to 1 down the neck
  setProgress(progress: number): void;
  point(x: number, y: number): void;
  leave(): void;
  tap(x: number, y: number): void;
  pluck(string: number, z?: number): void;
  // Moves a string gently without playing it
  sway(string: number): void;
  setRunning(running: boolean): void;
  resize(): void;
  dispose(): void;
}

interface Options {
  canvas: HTMLCanvasElement;
  name: string;
  font: string;
  still: boolean;
  onPluck(string: number): void;
}

// Small random maker so the mountains look the same every time
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

function mountainShape(seed: number, height: number, width: number) {
  const next = random(seed);
  const waves = Array.from({ length: 7 }, (_, i) => ({ f: (i + 1) * (1.3 + next()), p: next() * 6.28, a: 1 / (i + 1.4) }));
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -400);
  const steps = 260;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let y = 0;
    for (const w of waves) y += Math.abs(Math.sin(t * w.f * 6.28 + w.p)) * w.a;
    // Lower in the middle so the sun can be seen
    const valley = 0.32 + 0.68 * Math.min(1, Math.abs(t - 0.5) * 3.4);
    shape.lineTo((t - 0.5) * width, y * height * valley * 0.5 + next() * height * 0.018);
  }
  shape.lineTo(width / 2, -400);
  return shape;
}

export function createNeckScene({ canvas, name, font, still, onPluck }: Options): NeckScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 9000);
  const trash: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(thing: T) => {
    trash.push(thing);
    return thing;
  };

  const time = { value: 0 };
  const morning = { value: 0 };
  const sunY = { value: 0 };
  const dusk = { value: 0 };
  const pixels = { value: new THREE.Vector2(1, 1) };
  const horizon = { value: 0.55 };
  // A small copy of the sky, used as the reflection in the water
  const mirror = keep(new THREE.WebGLRenderTarget(4, 4));
  // Jumps up on each note, then fades
  const beat = { value: 0 };

  // Sky
  const skyMaterial = keep(
    new THREE.ShaderMaterial({ vertexShader: passUv, fragmentShader: skyFragment, uniforms: { uTime: time, uMorning: morning, uSunY: sunY, uDusk: dusk, uBeat: beat }, depthWrite: false }),
  );
  const sky = new THREE.Mesh(keep(new THREE.PlaneGeometry(16000, 8000)), skyMaterial);
  sky.renderOrder = -3;
  scene.add(sky);

  // The name, drawn on a flat card behind the mountains
  const nameCanvas = document.createElement("canvas");
  const nameTexture = keep(new THREE.CanvasTexture(nameCanvas));
  nameTexture.minFilter = THREE.LinearFilter;
  const nameMaterial = keep(new THREE.MeshBasicMaterial({ map: nameTexture, transparent: true, depthWrite: false }));
  const nameCard = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), nameMaterial);
  nameCard.renderOrder = -2;
  scene.add(nameCard);

  // Mountains, far to near
  const night = ["#b8391a", "#7a1d1c", "#43101c", "#1d0914"].map((c) => new THREE.Color(c));
  const day = ["#f3b9a0", "#c79aa8", "#8b7fa6", "#544a78"].map((c) => new THREE.Color(c));
  const ranges = [0, 1, 2, 3].map((i) => {
    const width = 9000 - i * 900;
    const material = keep(new THREE.MeshBasicMaterial({ color: night[i].clone() }));
    const mesh = new THREE.Mesh(keep(new THREE.ShapeGeometry(mountainShape(11 + i * 37, 520 - i * 75, width))), material);
    mesh.position.set((i % 2 ? 1 : -1) * 120 * i, -70 - i * 14, -3300 + i * 420);
    scene.add(mesh);
    return { mesh, material };
  });

  // Water and the wooden neck
  const water = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(14000, 8000)),
    keep(new THREE.ShaderMaterial({ vertexShader: woodVertex, fragmentShader: waterFragment, uniforms: { uTime: time, uMorning: morning, uBeat: beat, uMirror: { value: mirror.texture }, uPixels: pixels, uHorizon: horizon } })),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -45, -3900);
  scene.add(water);

  const wood = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(NECK_WIDTH, NECK_LENGTH)),
    keep(new THREE.ShaderMaterial({ vertexShader: woodVertex, fragmentShader: woodFragment, uniforms: { uMorning: morning } })),
  );
  wood.rotation.x = -Math.PI / 2;
  wood.position.z = 60 - NECK_LENGTH / 2;
  scene.add(wood);

  // Frets and the dots between them
  const fretGeometry = keep(new THREE.BoxGeometry(NECK_WIDTH, 0.22, 0.7));
  const fretMaterial = keep(new THREE.MeshBasicMaterial({ color: "#c98a52" }));
  const nutMaterial = keep(new THREE.MeshBasicMaterial({ color: "#efe2cf" }));
  for (let n = 0; n <= 24; n++) {
    const fret = new THREE.Mesh(fretGeometry, n === 0 ? nutMaterial : fretMaterial);
    fret.position.set(0, 0.1, -fretAt(n));
    if (n === 0) fret.scale.set(1, 3, 1.7);
    scene.add(fret);
  }
  const dotGeometry = keep(new THREE.CircleGeometry(1.25, 40));
  const dotMaterial = keep(new THREE.MeshBasicMaterial({ color: "#f3d9b8" }));
  for (const n of [3, 5, 7, 9, 12, 15, 17, 19, 21, 24]) {
    const z = -(fretAt(n) + fretAt(n - 1)) / 2;
    for (const x of n % 12 === 0 ? [-GAP * 1.5, GAP * 1.5] : [0]) {
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      dot.rotation.x = -Math.PI / 2;
      dot.scale.set(1, 1.5, 1);
      dot.position.set(x, 0.05, z);
      scene.add(dot);
    }
  }

  // Strings
  const segments = 700;
  const strings = Array.from({ length: STRINGS }, (_, i) => {
    const x = (i - (STRINGS - 1) / 2) * GAP;
    const positions = new Float32Array((segments + 1) * 6);
    const sides = new Float32Array((segments + 1) * 2);
    const index: number[] = [];
    for (let s = 0; s <= segments; s++) {
      const z = 60 - (s / segments) ** 1.35 * NECK_LENGTH;
      positions.set([x, 0.75, z, x, 0.75, z], s * 6);
      sides.set([-1, 1], s * 2);
      if (s < segments) index.push(s * 2, s * 2 + 1, s * 2 + 2, s * 2 + 1, s * 2 + 3, s * 2 + 2);
    }
    const geometry = keep(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("side", new THREE.BufferAttribute(sides, 1));
    geometry.setIndex(index);
    const uniforms = {
      uWidth: { value: 0.13 - i * 0.014 },
      uShake: { value: 0 },
      uAge: { value: 99 },
      uPluckZ: { value: -60 },
      uSpeed: { value: 34 + i * 6 },
      uColor: { value: new THREE.Color(i < 3 ? "#d59a5c" : "#e9ddd0") },
      uMorning: morning,
    };
    const material = keep(new THREE.ShaderMaterial({ vertexShader: stringVertex, fragmentShader: stringFragment, uniforms, side: THREE.DoubleSide }));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { x, uniforms };
  });

  // Sparks: they float over the neck, and fly off a string when it is played
  const SPARKS = 420;
  const DRIFTING = 110;
  const sparkPlace = new Float32Array(SPARKS * 3);
  const sparkMove = new Float32Array(SPARKS * 3);
  const sparkLife = new Float32Array(SPARKS * 2);
  const chance = random(97);
  for (let i = 0; i < SPARKS; i++) {
    const drifts = i < DRIFTING;
    sparkPlace.set([(chance() - 0.5) * 90, chance() * 4 - 6, -chance() * 1000], i * 3);
    sparkMove.set([(chance() - 0.5) * 1.6, 1.2 + chance() * 1.8, 0], i * 3);
    // [born, seconds alive]. Drifting ones start over by themselves.
    sparkLife.set(drifts ? [-chance() * 14, 14] : [-99, 1], i * 2);
  }
  const sparkGeometry = keep(new THREE.BufferGeometry());
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPlace, 3));
  sparkGeometry.setAttribute("move", new THREE.BufferAttribute(sparkMove, 3));
  sparkGeometry.setAttribute("life", new THREE.BufferAttribute(sparkLife, 2));
  const sparks = new THREE.Points(
    sparkGeometry,
    keep(
      new THREE.ShaderMaterial({
        vertexShader: sparkVertex,
        fragmentShader: sparkFragment,
        uniforms: { uTime: time, uMorning: morning, uPixels: pixels },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  sparks.frustumCulled = false;
  sparks.renderOrder = 5;
  if (!still) scene.add(sparks);
  let nextSpark = DRIFTING;

  function throwSparks(x: number, z: number) {
    for (let k = 0; k < 12; k++) {
      sparkPlace.set([x + (Math.random() - 0.5), 0.9, z + (Math.random() - 0.5) * 16], nextSpark * 3);
      sparkMove.set([(Math.random() - 0.5) * 7, 4 + Math.random() * 9, -Math.random() * 14], nextSpark * 3);
      sparkLife.set([time.value, 1.6 + Math.random() * 2.4], nextSpark * 2);
      nextSpark = nextSpark + 1 < SPARKS ? nextSpark + 1 : DRIFTING;
    }
    for (const name of ["position", "move", "life"]) sparkGeometry.attributes[name].needsUpdate = true;
  }

  let progress = 0;
  // The sunrise when the page opens, 0 to 1
  let rise = still ? 1 : 0;
  let smooth = 0;
  let lookX = 0;
  let running = false;
  // Drops the resolution when a computer can not keep up
  let sharp = 1.75;
  let slow = 0;
  let frame = 0;
  let last = 0;
  let pointer: { x: number; z: number } | null = null;
  const ray = new THREE.Raycaster();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.75);
  const hit = new THREE.Vector3();
  const mouse = new THREE.Vector2();

  const far = new Set<THREE.Object3D>([sky, nameCard, ...ranges.map((r) => r.mesh)]);
  const close = scene.children.filter((thing) => !far.has(thing));

  function place() {
    const at = smooth * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(at));
    const z = -(STOPS[i] + (STOPS[i + 1] - STOPS[i]) * (at - i));
    const tall = camera.aspect < 0.8;
    camera.position.set(lookX * 1.6, tall ? 15 : 11.5, z);
    camera.lookAt(lookX * 0.6, tall ? 13 : 12.5, z - 120);
    // Far things follow the camera so they stay on the horizon
    const drift = z * 0.86;
    sky.position.set(0, 60, z - 4600);
    ranges.forEach((r, k) => (r.mesh.position.z = -3300 + k * 420 + drift));
    nameCard.position.z = -3420 + drift;
    const up = 1 - (1 - rise) ** 3;
    nameCard.position.y = nameCard.userData.y - smooth * 2600 - (1 - up) * (nameCard.userData.y + nameCard.scale.y);
    nameMaterial.opacity = Math.max(0, 1 - smooth * 5.5);
    water.position.z = z - 3900;
    morning.value = THREE.MathUtils.smoothstep(smooth, 0.3, 1);
    dusk.value = THREE.MathUtils.smoothstep(smooth, 0.08, 0.2) * (1 - THREE.MathUtils.smoothstep(smooth, 0.56, 0.7));
    sunY.value = 0.03 + smooth ** 1.9 * 0.34 - (1 - up) * 0.3;
    // Where the horizon sits on the screen
    camera.updateMatrixWorld();
    hit.set(camera.position.x, camera.position.y, z - 100000).project(camera);
    horizon.value = hit.y * 0.5 + 0.5;
    ranges.forEach((r, k) => r.material.color.copy(night[k]).lerp(day[k], morning.value));
  }

  function draw() {
    place();
    // First the sky alone, for the reflection. Then everything.
    for (const thing of close) thing.visible = false;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    for (const thing of close) thing.visible = true;
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    if (!running) return;
    frame = requestAnimationFrame(loop);
    const step = Math.min(0.05, (now - last) / 1000 || 0.016);
    slow = step > 0.024 ? slow + step : Math.max(0, slow - step * 2);
    if (slow > 1.2 && sharp > 0.85) {
      sharp = Math.max(0.85, Math.min(window.devicePixelRatio, sharp) * 0.75);
      slow = 0;
      resize();
    }
    last = now;
    time.value += step;
    beat.value *= Math.exp(-step * 2.4);
    rise = Math.min(1, rise + step / 2.8);
    smooth += (progress - smooth) * Math.min(1, step * 6);
    lookX += ((mouse.x || 0) - lookX) * Math.min(1, step * 2.5);
    for (const s of strings) s.uniforms.uAge.value += step;
    draw();
  }

  function strike(string: number, z: number) {
    const { uniforms } = strings[string];
    uniforms.uPluckZ.value = z;
    uniforms.uAge.value = 0;
    uniforms.uShake.value = still ? 0 : 1;
    if (!still) beat.value = Math.min(1, beat.value + 0.4);
    if (!still) throwSparks(strings[string].x, z);
  }

  function pluck(string: number, z = camera.position.z - 38) {
    strike(string, z);
    onPluck(string);
  }

  function sway(string: number) {
    const { uniforms } = strings[string];
    uniforms.uPluckZ.value = camera.position.z - 60;
    uniforms.uAge.value = 0;
    uniforms.uShake.value = still ? 0 : 0.7;
  }

  function find(x: number, y: number) {
    mouse.set(x * 2 - 1, 1 - y * 2);
    ray.setFromCamera(mouse, camera);
    const spot = ray.ray.intersectPlane(floor, hit);
    if (!spot || camera.position.z - spot.z > 330) return null;
    return { x: spot.x, z: spot.z };
  }

  function drawName() {
    const tall = camera.aspect < 0.8;
    const lines = tall ? name.split(" ") : [name];
    const size = 260;
    const ctx = nameCanvas.getContext("2d")!;
    const style = `900 ${size}px ${font}`;
    ctx.font = style;
    ctx.fontStretch = "ultra-expanded";
    const wide = Math.max(...lines.map((l) => ctx.measureText(l).width));
    nameCanvas.width = Math.min(4096, Math.ceil(wide + 40));
    nameCanvas.height = Math.ceil(size * (lines.length * 0.9 + 0.35));
    ctx.font = style;
    ctx.fontStretch = "ultra-expanded";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffe9c4";
    lines.forEach((l, i) => ctx.fillText(l, nameCanvas.width / 2, size * (0.86 + i * 0.9)));
    nameTexture.dispose();
    nameTexture.needsUpdate = true;
    // Fit the card to the width of the screen
    const distance = 3420 + camera.position.z * 0.14;
    const visible = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distance * camera.aspect;
    const width = visible * (tall ? 0.94 : 0.92);
    const height = (width * nameCanvas.height) / nameCanvas.width;
    nameCard.scale.set(width, height, 1);
    nameCard.userData.y = (tall ? 330 : 190) + height / 2;
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, sharp));
    renderer.setSize(clientWidth, clientHeight, false);
    renderer.getDrawingBufferSize(pixels.value);
    mirror.setSize(Math.ceil(pixels.value.x / 2), Math.ceil(pixels.value.y / 2));
    camera.aspect = clientWidth / clientHeight;
    camera.fov = camera.aspect < 0.8 ? 62 : 50;
    camera.updateProjectionMatrix();
    place();
    drawName();
    draw();
  }

  return {
    setProgress(next) {
      progress = next;
      if (still) {
        smooth = next;
        draw();
      }
    },
    point(x, y) {
      const spot = find(x, y);
      if (spot && pointer) {
        for (let i = 0; i < STRINGS; i++) {
          const sx = strings[i].x;
          if ((pointer.x - sx) * (spot.x - sx) < 0) pluck(i, spot.z);
        }
      }
      pointer = spot;
    },
    leave() {
      pointer = null;
    },
    tap(x, y) {
      const spot = find(x, y);
      if (!spot) return;
      let best = 0;
      for (let i = 1; i < STRINGS; i++) if (Math.abs(strings[i].x - spot.x) < Math.abs(strings[best].x - spot.x)) best = i;
      if (Math.abs(strings[best].x - spot.x) < GAP) pluck(best, spot.z);
      mouse.x = 0;
    },
    pluck,
    sway,
    setRunning(next) {
      if (next === running || still) return;
      running = next;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      } else cancelAnimationFrame(frame);
    },
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      trash.forEach((t) => t.dispose());
    },
  };
}
