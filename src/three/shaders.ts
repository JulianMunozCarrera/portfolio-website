// Shader code for the opening scene

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

export const passUv = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Sky with the colours of a sunburst guitar, brighter as uMorning goes up
export const skyFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uMorning;
  uniform float uSunY;
  uniform float uDusk;
  uniform float uTime;
  uniform float uBeat;
  ${NOISE}
  void main() {
    vec2 p = (vUv - vec2(0.5, 0.5)) * vec2(2.0, 1.0) * 4.0;
    float d = length((p - vec2(0.0, uSunY)) * vec2(0.62, 1.0));
    d += (noise(p * vec2(1.4, 7.0) + uTime * 0.02) - 0.5) * 0.07;

    // Keep the sky above the sun dark while light text is over it
    d += uDusk * smoothstep(0.08, 0.32, p.y - uSunY) * 0.7;

    // Each note sends a ring of light out of the sun
    d *= 1.0 - uBeat * 0.16;
    float ring = exp(-pow((d - (1.0 - uBeat) * 1.6) / 0.09, 2.0)) * uBeat;

    vec3 edge = mix(vec3(0.055, 0.018, 0.05), vec3(0.52, 0.62, 0.86), uMorning);
    vec3 cherry = mix(vec3(0.42, 0.05, 0.07), vec3(0.96, 0.70, 0.66), uMorning);
    vec3 orange = mix(vec3(0.90, 0.30, 0.06), vec3(1.0, 0.80, 0.58), uMorning);
    vec3 amber = mix(vec3(1.0, 0.71, 0.20), vec3(1.0, 0.95, 0.82), uMorning);

    vec3 color = mix(amber, orange, smoothstep(0.08, 0.42, d));
    color = mix(color, cherry, smoothstep(0.32, 0.85, d));
    color = mix(color, edge, smoothstep(0.62, 1.55, d));

    color += vec3(0.5, 0.2, 0.06) * ring * (1.0 - uMorning * 0.6);

    float sun = smoothstep(0.115 + uBeat * 0.02, 0.108 + uBeat * 0.02, length(p - vec2(0.0, uSunY)));
    color = mix(color, vec3(1.0, 0.95, 0.78), sun);

    // Stars only where the sky is dark
    vec2 cell = floor(p * 90.0);
    float star = step(0.9975, hash(cell)) * smoothstep(0.9, 1.5, d) * (1.0 - uMorning);
    star *= 0.55 + 0.45 * sin(uTime * 1.5 + hash(cell + 3.0) * 40.0);
    color += star * 0.8;

    color += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Dark wood with the sun reflected down the middle
export const woodVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const woodFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform float uMorning;
  ${NOISE}
  void main() {
    float grain = noise(vec2(vWorld.x * 5.0, vWorld.z * 0.05));
    grain = grain * 0.6 + noise(vec2(vWorld.x * 22.0, vWorld.z * 0.16)) * 0.4;
    vec3 wood = mix(vec3(0.10, 0.032, 0.03), vec3(0.27, 0.09, 0.055), grain);
    wood = mix(wood, wood * 1.5 + vec3(0.05, 0.03, 0.03), uMorning);

    float distance = length(cameraPosition - vWorld);
    float shine = exp(-pow(vWorld.x / (3.0 + distance * 0.012), 2.0));
    shine *= smoothstep(20.0, 420.0, distance) * (0.6 + grain * 0.6);
    wood += mix(vec3(0.95, 0.36, 0.09), vec3(1.0, 0.82, 0.62), uMorning) * shine * 0.75;

    float haze = smoothstep(180.0, 900.0, distance);
    vec3 far = mix(vec3(0.93, 0.42, 0.10), vec3(1.0, 0.88, 0.74), uMorning);
    gl_FragColor = vec4(mix(wood, far, haze), 1.0);
  }
`;

// Water that reflects the sky, the mountains and the name
export const waterFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform sampler2D uMirror;
  uniform vec2 uPixels;
  uniform float uHorizon;
  uniform float uBeat;
  uniform float uMorning;
  uniform float uTime;
  ${NOISE}
  void main() {
    float distance = length(cameraPosition - vWorld);
    vec2 screen = gl_FragCoord.xy / uPixels;
    float below = max(0.0, uHorizon - screen.y);

    // Ripples get bigger closer to the camera
    float wave = noise(vec2(vWorld.x * 0.035, vWorld.z * 0.11 + uTime * 0.55));
    float small = noise(vec2(vWorld.x * 0.12, vWorld.z * 0.42 - uTime * 0.9));
    float ripple = (wave - 0.5) * 0.7 + (small - 0.5) * 0.5;
    vec2 look = vec2(screen.x + ripple * (0.006 + below * 0.13), uHorizon + below * 1.12 + ripple * (0.012 + below * 0.3));
    vec3 seen = texture2D(uMirror, clamp(look, 0.001, 0.999)).rgb;

    vec3 deep = mix(vec3(0.045, 0.012, 0.035), vec3(0.36, 0.45, 0.68), uMorning);
    float shallow = exp(-below * 3.4);
    vec3 color = mix(deep, seen * vec3(0.92, 0.84, 0.88), clamp(shallow * (0.72 + ripple * 0.5), 0.0, 0.9));

    // Broken line of sunlight
    float path = exp(-pow((screen.x - 0.5) / (0.035 + below * 0.22), 2.0));
    float glint = smoothstep(0.62, 0.8, small * 0.65 + wave * 0.45) * path * exp(-below * 4.0);
    color += mix(vec3(1.0, 0.55, 0.18), vec3(0.5, 0.42, 0.32), uMorning) * glint * (0.75 + uBeat * 0.9);
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Tiny glowing sparks
export const sparkVertex = /* glsl */ `
  attribute vec3 move;
  attribute vec2 life;
  uniform float uTime;
  uniform vec2 uPixels;
  varying float vLight;
  void main() {
    float age = uTime - life.x;
    if (life.y > 10.0) age = mod(age, life.y);
    float t = age / life.y;
    vec3 place = position + move * age;
    place.x += sin(age * 1.3 + position.z) * 0.8;
    vLight = step(0.0, t) * step(t, 1.0) * smoothstep(0.0, 0.08, t) * (1.0 - t);
    vec4 view = modelViewMatrix * vec4(place, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(uPixels.y * 0.16 / -view.z, 1.5, uPixels.y * 0.011);
  }
`;

export const sparkFragment = /* glsl */ `
  varying float vLight;
  uniform float uMorning;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = exp(-d * d * 4.5) - 0.011;
    gl_FragColor = vec4(vec3(1.0, 0.68, 0.28) * glow * vLight * (1.0 - uMorning * 0.75), 1.0);
  }
`;

// Each string is a thin ribbon that shakes sideways when played
export const stringVertex = /* glsl */ `
  attribute float side;
  varying float vGlow;
  varying float vSide;
  varying float vDistance;
  uniform float uWidth;
  uniform float uShake;
  uniform float uAge;
  uniform float uPluckZ;
  uniform float uSpeed;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float along = world.z - uPluckZ;
    float reach = uAge * 300.0;

    // Two pulses run away from the finger
    float pulse = exp(-pow((abs(along) - reach) / 16.0, 2.0)) * exp(-uAge * 0.6);
    float body = exp(-pow(along / 150.0, 2.0)) * exp(-uAge * 1.0);
    float shake = sin(uAge * uSpeed) * body * 0.85 + pulse * 0.6;
    world.x += shake * uShake;

    float distance = length(cameraPosition - world.xyz);
    float width = max(uWidth, distance * 0.00085);
    world.x += side * width;
    vGlow = clamp(pulse * 1.6 + body * 0.8, 0.0, 1.0) * step(0.001, uShake);
    vSide = side;
    vDistance = distance;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const stringFragment = /* glsl */ `
  varying float vGlow;
  varying float vSide;
  varying float vDistance;
  uniform vec3 uColor;
  uniform float uMorning;
  void main() {
    float round = 1.0 - vSide * vSide * 0.65;
    vec3 color = uColor * round * (0.75 + smoothstep(20.0, 300.0, vDistance) * 0.6);
    color = mix(color, vec3(1.0, 0.93, 0.72), vGlow);
    color = mix(color, vec3(1.0, 0.86, 0.62), smoothstep(350.0, 950.0, vDistance) * 0.8);
    gl_FragColor = vec4(color, 1.0);
  }
`;
