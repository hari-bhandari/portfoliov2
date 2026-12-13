/**
 * "Risk-aware inspection" scene, in plain WebGL (no 3D library, a few KB gzipped).
 *
 * A synthetic terrain drawn the way a survey map is drawn: contour lines, a soft relief shade and a
 * stipple of sample points. A few regions carry an uncertain, high-consequence hazard, and there the
 * map will not hold still: its contours waver and its points flicker. A UAV chooses where to fly next
 * by weighing risk against distance, looks, and the ground settles. Where it has looked the map gains
 * finer contours for a while. It is an illustration of the SafeScout research question, not a result.
 *
 * Performance notes:
 * - The terrain is one static vertex buffer shared by the surface and the points; heights are computed once.
 * - The surface is drawn twice (depth, then colour) so only the nearest slope is ever shaded.
 * - Per frame, only the rows under the sensor footprint are re-uploaded (bufferSubData).
 * - Device pixel ratio is capped, and drops to 1 if frames are consistently slow.
 * - The caller stops the loop when the canvas is off-screen or the tab is hidden.
 */

/* ---------- Deterministic terrain ---------- */

const hash = (x, z) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const smooth = t => t * t * (3 - 2 * t)
const noise = (x, z) => {
  const xi = Math.floor(x)
  const zi = Math.floor(z)
  const xf = smooth(x - xi)
  const zf = smooth(z - zi)
  const a = hash(xi, zi)
  const b = hash(xi + 1, zi)
  const c = hash(xi, zi + 1)
  const d = hash(xi + 1, zi + 1)
  return a + (b - a) * xf + (c - a) * zf + (a - b - c + d) * xf * zf
}
const fbm = (x, z) => {
  let v = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < 5; i++) {
    v += amp * noise(x * f, z * f)
    f *= 2.03
    amp *= 0.5
  }
  return v
}

const SIZE_X = 13
const SIZE_Z = 8.5

// A ridge to the north and a valley cutting across: landslide country.
const heightAt = (x, z) => {
  const base = fbm(x * 0.32 + 4.1, z * 0.32 + 1.7) * 2.1
  const ridge = Math.exp(-((z + 2.6) ** 2) / 3.2) * 1.15
  const valley = -Math.exp(-((x * 0.55 + z * 0.5 - 0.6) ** 2) / 1.4) * 0.95
  const detail = fbm(x * 1.4, z * 1.4) * 0.18
  return base + ridge + valley + detail - 1.2
}

// Seeded random for hazard placement, so cycles vary but stay reproducible.
const mulberry = seed => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/* ---------- Minimal matrix maths (column-major, like GLSL) ---------- */

const perspective = (fovy, aspect, near, far) => {
  const f = 1 / Math.tan(fovy / 2)
  const nf = 1 / (near - far)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0])
}

const lookAt = (eye, target) => {
  let zx = eye[0] - target[0]
  let zy = eye[1] - target[1]
  let zz = eye[2] - target[2]
  let len = Math.hypot(zx, zy, zz)
  zx /= len
  zy /= len
  zz /= len
  // x = up(0, 1, 0) cross z
  let xx = zz
  const xy = 0
  let xz = -zx
  len = Math.hypot(xx, xz)
  xx /= len
  xz /= len
  // y = z cross x
  const yx = zy * xz - zz * xy
  const yy = zz * xx - zx * xz
  const yz = zx * xy - zy * xx
  return new Float32Array([
    xx,
    yx,
    zx,
    0,
    xy,
    yy,
    zy,
    0,
    xz,
    yz,
    zz,
    0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ])
}

/* ---------- Shaders (GLSL ES 1.0, runs on WebGL 1 and 2) ---------- */

// One vertex shader for both the surface and the points, so they move as one body and the points can
// be depth-tested against the surface. No uniform here shares a name with one in a fragment shader:
// the two stages default to different precisions, and a shared name would then fail to link.
const SCENE_VS = `
precision highp float;
attribute vec3 aPos;
attribute vec2 aNorm;
attribute float aSeen;
attribute float aRand;
uniform mat4 uView;
uniform mat4 uProj;
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uIntro;
uniform float uSweep;
uniform float uThemeLight;
uniform vec3 uLight;
uniform vec3 uPointer;
uniform vec4 uPulse;
uniform vec4 uClick;
uniform vec4 uHazards[4];
uniform float uResolved[4];
varying vec4 vA; // height, risk, known, scan
varying vec4 vB; // glow, tint, fog, edge
varying vec4 vC; // shade, rise, point brightness, lens
varying vec2 vXZ;

void main() {
  vec3 p = aPos;

  // Arrival: the ground rises as one wave, far ridge first.
  float order = (aPos.z / ${SIZE_Z.toFixed(1)} + 0.5) * 0.5 + 0.09 + 0.09 * sin(aPos.x * 1.3) * sin(aPos.z * 1.9);
  float rise = smoothstep(order, order + 0.3, uIntro * 0.98);
  p.y = aPos.y - 0.9 * (1.0 - rise) * (1.0 - rise);

  // The ground swells a little under the pointer, like a lens passing over the map.
  vec2 dq = aPos.xz - uPointer.xy;
  float lens = exp(-dot(dq, dq) / 1.25) * uPointer.z;
  p.y += lens * 0.3;

  // Each inspection sends one ring out across the terrain.
  float pd = length(aPos.xz - uPulse.xy) - uPulse.z * 2.3;
  float pulse = exp(-(pd * pd) / 0.05) * uPulse.w;
  // And so does a click: that is you, telling the drone where to look.
  float cd = length(aPos.xz - uClick.xy) - uClick.z * 2.6;
  pulse = clamp(pulse + exp(-(cd * cd) / 0.04) * uClick.w, 0.0, 1.5);
  p.y += pulse * 0.14;

  // Now and then a survey line sweeps the whole field.
  float sd = aPos.x - uSweep;
  float sweep = exp(-(sd * sd) / 0.1);

  vec4 mv = uView * vec4(p, 1.0);
  gl_Position = uProj * mv;

  float risk = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 dp = aPos.xz - uHazards[i].xy;
    float g = exp(-dot(dp, dp) / (uHazards[i].z * uHazards[i].z));
    risk += g * uHazards[i].w * (1.0 - uResolved[i]);
  }
  risk = clamp(risk, 0.0, 1.0);
  // Uncertain ground does not sit still: its points flicker until the drone has looked.
  float shimmer = risk * (0.5 + 0.5 * sin(uTime * 4.2 + aRand * 43.0));

  // What the drone has looked at stays sharper for a while, then fades back to the coarse map.
  float since = uTime - aSeen;
  float scan = aSeen > 0.0 ? exp(-since / 3.2) : 0.0;
  float known = aSeen > 0.0 ? exp(-since / 18.0) : 0.0;

  // Relief: how squarely each slope faces the light.
  vec3 n = normalize(vec3(aNorm.x, 1.0, aNorm.y));
  float shade = max(dot(n, uLight), 0.0);
  float lit = shade - uLight.y;
  // Stipple the slopes in shadow on a light page, and the slopes in light on a dark one.
  float stipple = mix(clamp(lit * 3.0, 0.0, 1.0), clamp(-lit * 2.6, 0.0, 1.0), uThemeLight);

  // The map dissolves towards its edges along an uneven line, so it never ends on a ruled edge.
  float border = min(${(SIZE_X / 2).toFixed(2)} - abs(aPos.x), ${(SIZE_Z / 2).toFixed(2)} - abs(aPos.z));
  float ragged = 0.18 * sin(aPos.x * 1.7 + aPos.z * 0.9) + 0.12 * sin(aPos.z * 2.3 - aPos.x * 1.1);
  float edge = smoothstep(0.0, 0.8, border - 0.3 + ragged);

  float appear = smoothstep(order + 0.1 + aRand * 0.14, order + 0.1 + aRand * 0.14 + 0.2, uIntro * 1.14);
  float bright = (0.1 + stipple * 0.24 + aRand * 0.05) * appear;
  float glow = (lens * 0.28 + pulse * 0.7 + sweep * 0.3 + shimmer * 0.35) * appear;

  vA = vec4(aPos.y, risk, known, scan);
  vB = vec4(glow, clamp(pulse * 0.9, 0.0, 1.0), smoothstep(-24.0, -13.0, mv.z), edge);
  vC = vec4(shade, rise, bright, lens);
  vXZ = aPos.xz;

  float size = uSize * (0.8 + stipple * 0.25 + risk * 0.8 + shimmer * 0.7 + scan * 0.3 + lens * 0.4 + pulse * 0.65 + sweep * 0.35);
  gl_PointSize = size * uPixelRatio * (17.0 / -mv.z);
}`

// The surface: relief shade, contour lines and the haze of an unresolved hazard.
const surfaceFS = derivatives => `${derivatives ? "#extension GL_OES_standard_derivatives : enable\n" : ""}
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uFTime;
uniform float uFIntro;
uniform float uFLight;
uniform float uFlat;
uniform float uPx;
uniform float uFreq;
varying vec4 vA;
varying vec4 vB;
varying vec4 vC;
varying vec2 vXZ;

// One anti-aliased line wherever v crosses a whole number. Where the lines would crowd closer than a
// couple of pixels they fade out instead of filling in.
float contour(float v, float w) {
${
  derivatives
    ? `  float fw = fwidth(v);
  float d = abs(fract(v - 0.5) - 0.5) / max(fw, 0.00001);
  return (1.0 - smoothstep(w - 0.55, w + 0.55, d)) * (1.0 - smoothstep(0.28, 0.62, fw));`
    : `  float d = abs(fract(v - 0.5) - 0.5);
  return 1.0 - smoothstep(0.02 * w, 0.07 * w, d);`
}
}

void main() {
  float edge = vB.w;
  if (edge < 0.004) discard;
  float h = vA.x;
  float risk = vA.y;

  // Where the map is unsure of itself, its contours will not hold still.
  float waver = risk * (0.34 * sin(vXZ.x * 6.0 + uFTime * 1.9) * sin(vXZ.y * 7.3 - uFTime * 1.5)
    + 0.16 * sin(vXZ.x * 13.0 - vXZ.y * 11.0 + uFTime * 3.1));
  float v = h * uFreq + waver;

  float minor = contour(v, 0.5 * uPx);
  float major = contour(v * 0.25, 0.78 * uPx);
  float fine = contour(v * 2.0, 0.45 * uPx);
  // Finer lines show where the drone has looked, and under the pointer.
  float detail = clamp(vA.z * 0.9 + vA.w * 0.5 + vC.w, 0.0, 1.0);

  // Arrival: the contours are plotted from the valley floor up, with the pen showing in the accent colour.
  float hn = clamp((h + 1.7) / 3.6, 0.0, 1.0);
  float pen = (uFIntro - 0.22) / 0.78 * 1.2;
  float drawn = smoothstep(hn - 0.05, hn + 0.05, pen);
  float q = (pen - hn) / 0.07;
  float front = exp(-q * q) * (1.0 - smoothstep(0.9, 1.0, uFIntro));

  float lines = (minor * 0.42 + major * 0.5 + fine * detail * 0.3) * drawn;
  lines *= 1.0 + vB.x * 1.6;
  lines += front * (minor + major) * 0.7;

  float lit = vC.x - uFlat;
  float relief = mix(clamp(lit * 3.0, 0.0, 1.0), clamp(-lit * 2.4, 0.0, 1.0), uFLight);
  float blot = 0.5 + 0.5 * sin(vXZ.x * 3.1 + uFTime * 0.9) * sin(vXZ.y * 3.7 - uFTime * 0.7);
  float haze = smoothstep(0.05, 0.9, risk) * (0.06 + 0.08 * blot);

  float tint = clamp(max(max(smoothstep(0.22, 0.42, risk), smoothstep(0.15, 0.45, vB.y)), vC.w * 0.85) + front, 0.0, 1.0);
  vec3 col = mix(uInk, uAccent, tint);
  float a = clamp((relief * 0.2 + lines + haze + (vB.y + vC.w) * 0.06) * uAlpha, 0.0, 1.0) * edge * vB.z * vC.y;
  gl_FragColor = vec4(col * a, a);
}`

// The sample points lying on the surface.
const POINT_FS = `
precision mediump float;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uAlpha;
varying vec4 vA;
varying vec4 vB;
varying vec4 vC;

void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float soft = smoothstep(0.5, 0.25, r);
  // A narrow band between ink and accent, so the two never mix into brown.
  vec3 col = mix(uInk, uAccent, max(smoothstep(0.22, 0.42, vA.y), smoothstep(0.15, 0.45, vB.y)));
  // vC.y keeps the points out of sight until the ground under them has risen.
  float a = clamp((vC.z + vA.y * 0.6 + vA.w * 0.14 + vB.x) * soft * vB.z * vB.w * uAlpha, 0.0, 1.0) * vC.y * vC.y;
  gl_FragColor = vec4(col * a, a);
}`

// Shared by everything that belongs to the drone: trail, footprint, sensor cone, beacons and the craft.
const SIMPLE_VS = `
precision highp float;
attribute vec3 aPos;
attribute float aAlpha;
uniform mat4 uView;
uniform mat4 uProj;
uniform float uPointSize;
varying float vAlpha;
void main() {
  vAlpha = aAlpha;
  gl_Position = uProj * uView * vec4(aPos, 1.0);
  gl_PointSize = uPointSize;
}`

// uShape: 0 plain, 1 a soft disc, 2 a small quadcopter seen from above.
const SIMPLE_FS = `
precision mediump float;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uShape;
varying float vAlpha;
void main() {
  float a = vAlpha * uOpacity;
  if (uShape > 1.5) {
    vec2 q = gl_PointCoord - 0.5;
    vec2 aq = abs(q);
    float body = 1.0 - smoothstep(0.1, 0.14, length(q));
    float arms = (1.0 - smoothstep(0.025, 0.06, abs(aq.x - aq.y) * 0.7071)) * (1.0 - smoothstep(0.34, 0.38, length(q)));
    float rd = length(aq - vec2(0.27));
    float rotors = (1.0 - smoothstep(0.14, 0.18, rd)) * (0.4 + 0.6 * smoothstep(0.07, 0.12, rd));
    a *= clamp(body + arms + rotors, 0.0, 1.0);
    if (a < 0.01) discard;
  } else if (uShape > 0.5) {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    a *= smoothstep(0.5, 0.32, r) * mix(1.0, 0.5, smoothstep(0.18, 0.28, r));
  }
  gl_FragColor = vec4(uColor * a, a);
}`

const compile = (gl, vs, fs) => {
  const program = gl.createProgram()
  ;[
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ].forEach(([type, src]) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
  })
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  const uniforms = {}
  const attrs = {}
  return {
    program,
    loc: name => (name in uniforms ? uniforms[name] : (uniforms[name] = gl.getUniformLocation(program, name))),
    attr: name => (name in attrs ? attrs[name] : (attrs[name] = gl.getAttribLocation(program, name))),
  }
}

const parseColor = (value, fallback) => {
  const m = /^#?([0-9a-f]{6})$/i.exec((value || "").trim())
  const hex = m ? m[1] : fallback
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
}

const readTheme = () => {
  const root = document.documentElement
  const cs = getComputedStyle(root)
  return {
    light: root.dataset.theme === "light" ? 1 : 0,
    ink: parseColor(cs.getPropertyValue("--text"), "ecebe7"),
    accent: parseColor(cs.getPropertyValue("--accent"), "ee8a4f"),
  }
}

const SCENE_ATTRS = ["aPos", "aNorm", "aSeen", "aRand"]

// variant "hero" frames the terrain to the right of the hero copy; "wide" fills a full-width frame.
export function createTerrainScene(canvas, { reducedMotion = false, onStatus, variant = "hero" } = {}) {
  const wide = variant === "wide"
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: true,
    depth: true,
    premultipliedAlpha: true,
    powerPreference: "low-power",
  })
  if (!gl) throw new Error("WebGL unavailable")

  const width = () => canvas.clientWidth || 1
  const height = () => canvas.clientHeight || 1
  const small = width() < 640
  let pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)

  // Screen-space derivatives keep the contour lines one width at any distance.
  const derivatives = !!gl.getExtension("OES_standard_derivatives")
  const surfaceProg = compile(gl, SCENE_VS, surfaceFS(derivatives))
  const pointProg = compile(gl, SCENE_VS, POINT_FS)
  const simpleProg = compile(gl, SIMPLE_VS, SIMPLE_FS)

  /* ---- Terrain buffers ---- */
  const NX = small ? 112 : 196
  const NZ = small ? 74 : 128
  const count = NX * NZ
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 2)
  const seen = new Float32Array(count)
  const rand = new Float32Array(count)
  for (let iz = 0; iz < NZ; iz++) {
    for (let ix = 0; ix < NX; ix++) {
      const i = iz * NX + ix
      // Slight jitter breaks the grid so it reads as survey data, not a mesh.
      const x = (ix / (NX - 1) - 0.5) * SIZE_X + (hash(ix, iz) - 0.5) * 0.05
      const z = (iz / (NZ - 1) - 0.5) * SIZE_Z + (hash(iz, ix) - 0.5) * 0.05
      positions[i * 3] = x
      positions[i * 3 + 1] = heightAt(x, z)
      positions[i * 3 + 2] = z
      rand[i] = hash(ix * 3.1, iz * 7.7)
    }
  }
  // Slopes, from neighbouring heights. Stored as the x and z of the unnormalised normal (its y is 1).
  const at = (ix, iz, k) => positions[(iz * NX + ix) * 3 + k]
  for (let iz = 0; iz < NZ; iz++) {
    for (let ix = 0; ix < NX; ix++) {
      const i = iz * NX + ix
      const x0 = Math.max(0, ix - 1)
      const x1 = Math.min(NX - 1, ix + 1)
      const z0 = Math.max(0, iz - 1)
      const z1 = Math.min(NZ - 1, iz + 1)
      normals[i * 2] = -(at(x1, iz, 1) - at(x0, iz, 1)) / (at(x1, iz, 0) - at(x0, iz, 0))
      normals[i * 2 + 1] = -(at(ix, z1, 1) - at(ix, z0, 1)) / (at(ix, z1, 2) - at(ix, z0, 2))
    }
  }
  // Two triangles per grid cell. Fewer than 65536 vertices, so 16-bit indices are enough.
  const indices = new Uint16Array((NX - 1) * (NZ - 1) * 6)
  for (let iz = 0, k = 0; iz < NZ - 1; iz++) {
    for (let ix = 0; ix < NX - 1; ix++) {
      const a = iz * NX + ix
      const c = a + NX
      indices[k++] = a
      indices[k++] = c
      indices[k++] = a + 1
      indices[k++] = a + 1
      indices[k++] = c
      indices[k++] = c + 1
    }
  }

  const makeBuffer = (data, usage = gl.STATIC_DRAW) => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, usage)
    return b
  }
  const posBuf = makeBuffer(positions)
  const normBuf = makeBuffer(normals)
  const seenBuf = makeBuffer(seen, gl.DYNAMIC_DRAW)
  const randBuf = makeBuffer(rand)
  const indexBuf = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)

  /* ---- Everything that belongs to the drone ---- */
  const RING_SEG = 56
  const FOOT_R = 0.62
  const TRAIL = 160
  const makeOverlay = (n, alphaFn) => {
    const pos = new Float32Array(n * 3)
    const alpha = new Float32Array(n).map((_, i) => alphaFn(i))
    return { n, pos, posBuf: makeBuffer(pos, gl.DYNAMIC_DRAW), alphaBuf: makeBuffer(alpha) }
  }
  const ring = makeOverlay(RING_SEG, () => 1)
  // The sensor's field of view: a fan from the craft down to its footprint, fading towards the ground.
  const cone = makeOverlay(RING_SEG + 2, i => (i === 0 ? 1 : 0.05))
  const trail = makeOverlay(TRAIL, i => (i / (TRAIL - 1)) ** 1.6)
  const craft = makeOverlay(1, () => 1)
  const shadow = makeOverlay(1, () => 1)
  // Each unresolved hazard gets a thin beacon rising from it and a sonar ring spreading on the ground.
  const beacons = makeOverlay(8, i => (i % 2 === 0 ? 0.9 : 0))
  const sonar = makeOverlay(4 * RING_SEG, () => 1)
  // Where the user last asked the drone to look.
  const flag = makeOverlay(RING_SEG, () => 1)
  const overlays = [ring, cone, trail, craft, shadow, beacons, sonar, flag]

  /* ---- Uniform state ---- */
  let colors = readTheme()
  const hazardsU = new Float32Array(16)
  const resolvedU = new Float32Array(4)
  const light = new Float32Array([-0.12, 0.62, -0.77])
  const FOV = (34 * Math.PI) / 180
  let view = lookAt([0, 6, 11], [0, 0, 0])
  let proj = perspective(FOV, width() / height(), 0.1, 60)
  // 0 to 1 over the first few seconds on screen; the map plots itself as it goes.
  let intro = reducedMotion ? 1 : 0
  let elapsed = 0
  let running = false

  /* ---- Mission state ---- */
  const ALT = 1.25
  const pos = wide ? [-4.6, 0, 2.4] : [4.8, 0, 2.6]
  pos[1] = heightAt(pos[0], pos[2]) + ALT
  const vel = [0, 0]
  const trailPts = Array.from({ length: TRAIL }, () => pos.slice())
  let rng = mulberry(7)
  let hazards = []
  let budget = 1
  let phase = "transit"
  let hoverT = 0
  let current = null
  let cycleRest = 0
  // The ring an inspection sends out, and the one a click sends out: where each started and when.
  const pulse = { x: 0, z: 0, t0: -100 }
  const click = { x: 0, z: 0, t0: -100 }
  // A place the user clicked: the drone drops what it is doing and goes to look.
  let order = null

  const spawnHazards = () => {
    hazards = []
    for (let i = 0; i < 4; i++) {
      let x
      let z
      let tries = 0
      do {
        // Hazards stay on the right two-thirds, clear of the hero copy on wide screens.
        x = wide ? (rng() - 0.5) * (SIZE_X - 4) : -1.6 + rng() * 6.6
        z = (rng() - 0.5) * (SIZE_Z - 2.8)
        tries++
      } while (tries < 30 && hazards.some(h => Math.hypot(h.x - x, h.z - z) < 2.2))
      hazards.push({ x, z, r: 0.55 + rng() * 0.45, risk: 0.45 + rng() * 0.55, resolved: 0, target: 0, done: false })
    }
    hazards.forEach((h, i) => hazardsU.set([h.x, h.z, h.r, h.risk], i * 4))
  }
  spawnHazards()

  // The toy policy: value = risk discounted by travel cost.
  const chooseNext = () => {
    let best = null
    let bestScore = -Infinity
    hazards.forEach(h => {
      if (h.done) return
      const score = h.risk - 0.09 * Math.hypot(h.x - pos[0], h.z - pos[2])
      if (score > bestScore) {
        bestScore = score
        best = h
      }
    })
    return best
  }

  // Mark the points under the footprint as seen, and upload only those rows.
  const markSeen = time => {
    const fx = Math.round((pos[0] / SIZE_X + 0.5) * (NX - 1))
    const fz = Math.round((pos[2] / SIZE_Z + 0.5) * (NZ - 1))
    const rx = Math.ceil((FOOT_R / SIZE_X) * (NX - 1))
    const rz = Math.ceil((FOOT_R / SIZE_Z) * (NZ - 1))
    const z0 = Math.max(0, fz - rz)
    const z1 = Math.min(NZ - 1, fz + rz)
    const x0 = Math.max(0, fx - rx)
    const x1 = Math.min(NX - 1, fx + rx)
    if (z0 > z1 || x0 > x1) return
    for (let iz = z0; iz <= z1; iz++) {
      for (let ix = x0; ix <= x1; ix++) {
        const i = iz * NX + ix
        const dx = positions[i * 3] - pos[0]
        const dz = positions[i * 3 + 2] - pos[2]
        if (dx * dx + dz * dz < FOOT_R * FOOT_R) seen[i] = time
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, seenBuf)
    gl.bufferSubData(gl.ARRAY_BUFFER, z0 * NX * 4, seen.subarray(z0 * NX, (z1 + 1) * NX))
  }

  // A circle draped over the ground.
  const circle = (target, offset, cx, cz, radius, lift, spin = 0) => {
    for (let i = 0; i < RING_SEG; i++) {
      const a = (i / RING_SEG) * Math.PI * 2 + spin
      const x = cx + Math.cos(a) * radius
      const z = cz + Math.sin(a) * radius
      target.pos.set([x, heightAt(x, z) + lift, z], (offset + i) * 3)
    }
  }

  const uploadOverlays = () => {
    const ground = heightAt(pos[0], pos[2])
    circle(ring, 0, pos[0], pos[2], FOOT_R, 0.03)
    cone.pos.set(pos, 0)
    cone.pos.set(ring.pos, 3)
    cone.pos.set(ring.pos.subarray(0, 3), (RING_SEG + 1) * 3)
    for (let i = 0; i < TRAIL; i++) trail.pos.set(trailPts[i], i * 3)
    craft.pos.set(pos)
    shadow.pos.set([pos[0], ground + 0.04, pos[2]])
    hazards.forEach((h, i) => {
      const hy = heightAt(h.x, h.z)
      beacons.pos.set([h.x, hy + 0.05, h.z, h.x, hy + 1.9, h.z], i * 6)
      const grow = (elapsed * 0.32 + i * 0.27) % 1
      circle(sonar, i * RING_SEG, h.x, h.z, h.r * (0.35 + grow * 1.25), 0.04)
    })
    if (order) circle(flag, 0, order.x, order.z, 0.3 + 0.06 * Math.sin(elapsed * 6), 0.05, elapsed * 0.8)
    overlays.forEach(o => {
      gl.bindBuffer(gl.ARRAY_BUFFER, o.posBuf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, o.pos)
    })
  }

  let lastStatus = ""
  const report = () => {
    if (!onStatus) return
    const resolved = hazards.filter(h => h.done).length
    const key = `${resolved}|${Math.round(budget * 100)}`
    if (key !== lastStatus) {
      lastStatus = key
      onStatus({ resolved, total: hazards.length, budget })
    }
  }

  const step = (dt, time) => {
    if (phase === "rest") {
      cycleRest -= dt
      if (cycleRest <= 0) {
        rng = mulberry(Math.floor(time * 1000))
        spawnHazards()
        hazards.forEach(h => {
          h.resolved = 1
          h.target = 0
        })
        budget = 1
        phase = "transit"
      }
    }
    if (order && phase !== "inspect" && current !== order) {
      current = order
      phase = "transit"
    }
    if (phase === "transit" && (!current || current.done)) {
      current = chooseNext()
      if (!current) {
        phase = "rest"
        cycleRest = 3.5
      }
    }

    // Steer toward the target, or drift in a lazy survey pattern while resting.
    const gx = current && phase !== "rest" ? current.x : (wide ? 0 : 1.8) + Math.sin(time * 0.15) * 3
    const gz = current && phase !== "rest" ? current.z : Math.cos(time * 0.11) * 2.2
    const tx = gx - pos[0]
    const tz = gz - pos[2]
    const dist = Math.hypot(tx, tz) || 1e-6
    // An order from the user is flown at close to twice the usual speed.
    const speed = Math.min(current && current === order ? 2.1 : 1.15, dist * 1.4)
    const k = Math.min(1, dt * 1.6)
    vel[0] += ((tx / dist) * speed - vel[0]) * k
    vel[1] += ((tz / dist) * speed - vel[1]) * k
    pos[0] += vel[0] * dt
    pos[2] += vel[1] * dt
    pos[1] += (heightAt(pos[0], pos[2]) + ALT - pos[1]) * Math.min(1, dt * 3)

    if (phase !== "rest") budget = Math.max(0.05, budget - dt * 0.012)
    if (phase === "transit" && current && dist < 0.22) {
      phase = "inspect"
      hoverT = 1.4
      pulse.x = current.x
      pulse.z = current.z
      pulse.t0 = time
    }
    if (phase === "inspect") {
      hoverT -= dt
      current.target = 1
      if (current === order) {
        // Looking where the user pointed also settles any hazard that is under the footprint.
        hazards.forEach(h => {
          if (Math.hypot(h.x - order.x, h.z - order.z) < h.r + 0.5) {
            h.target = 1
            h.done = true
          }
        })
      }
      if (hoverT <= 0) {
        current.done = true
        if (current === order) order = null
        current = null
        phase = "transit"
      }
    }

    hazards.forEach((h, i) => {
      h.resolved += (h.target - h.resolved) * Math.min(1, dt * 1.3)
      resolvedU[i] = h.resolved
    })

    const oldest = trailPts.shift()
    oldest[0] = pos[0]
    oldest[1] = pos[1]
    oldest[2] = pos[2]
    trailPts.push(oldest)
    markSeen(time)
    report()
  }

  /* ---- Camera, light and pointer ---- */
  const GROUND = -0.7
  // gx, gz, gs: where the pointer's line of sight meets the ground, and how strongly it shows.
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, cx: 0, cy: 0, seen: false, gx: 0, gz: 0, gs: 0 }
  const onPointer = e => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    pointer.cx = e.clientX
    pointer.cy = e.clientY
    pointer.seen = e.pointerType === "mouse"
  }
  // Where a point on the screen meets the ground, or null if it misses the map.
  let eye = [0, 6, 11]
  const cast = (cx, cy) => {
    const rect = canvas.getBoundingClientRect()
    const nx = ((cx - rect.left) / (rect.width || 1)) * 2 - 1
    const ny = 1 - ((cy - rect.top) / (rect.height || 1)) * 2
    if (Math.abs(nx) > 1 || Math.abs(ny) > 1) return null
    // Beside the hero copy the terrain is faded out, so it does not answer there.
    if (!wide && !small && nx < -0.35) return null
    // The view matrix rows are the camera's right, up and backward axes.
    const t = Math.tan(FOV / 2)
    const a = nx * t * (rect.width / (rect.height || 1))
    const b = ny * t
    const dx = view[0] * a + view[1] * b - view[2]
    const dy = view[4] * a + view[5] * b - view[6]
    const dz = view[8] * a + view[9] * b - view[10]
    if (dy > -1e-4) return null
    const k = (GROUND - eye[1]) / dy
    const hx = eye[0] + dx * k
    const hz = eye[2] + dz * k
    return Math.abs(hx) < SIZE_X / 2 && Math.abs(hz) < SIZE_Z / 2 ? [hx, hz] : null
  }

  // Click or tap the terrain and the drone goes there. Links, buttons and form fields are left alone.
  const cursorHost = reducedMotion ? null : wide ? canvas.parentElement : canvas.closest("section")
  let cursorOn = false
  const onClick = e => {
    if (e.target.closest && e.target.closest("a, button, input, textarea, select, summary, [role='button']")) return
    const at = cast(e.clientX, e.clientY)
    if (!at) return
    order = { x: at[0], z: at[1], done: false, target: 0 }
    click.x = at[0]
    click.z = at[1]
    click.t0 = elapsed
  }
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointer, { passive: true })
    window.addEventListener("click", onClick)
  }

  const placeCamera = time => {
    pointer.x += (pointer.tx - pointer.x) * 0.04
    pointer.y += (pointer.ty - pointer.y) * 0.04
    const orbit = reducedMotion ? 0 : Math.sin(time * 0.05) * 0.12
    // Arrival: the camera swings round and drops in while the map plots itself.
    const away = (1 - intro) ** 3
    // Scrolling away lifts the camera towards a map view.
    const lift = reducedMotion || wide ? 0 : Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 1)))
    const angle = -0.62 + orbit + pointer.x * 0.08 + away * 0.7
    const radius = (wide ? (small ? 11.5 : 10.2) : small ? 13.2 : 12.4) + away * 5.5 + lift * 1.2
    const elev = (wide ? 6.4 : 7.4) - pointer.y * 0.5 + away * 3 + lift * 3.2
    const target = wide ? [0, -0.9, 0.4] : [0.9, -1.1, 0.2]
    eye = [Math.sin(angle) * radius, elev, Math.cos(angle) * radius]
    view = lookAt(eye, target)

    // The light sits to the upper left, as on a printed relief map, and leans with the pointer.
    const az = -1.73 + pointer.x * 0.55 + (reducedMotion ? 0 : Math.sin(time * 0.07) * 0.25)
    light[0] = Math.cos(az) * 0.78
    light[2] = Math.sin(az) * 0.78

    // Cast the pointer onto the ground, so the terrain can answer where it actually is.
    const at = pointer.seen ? cast(pointer.cx, pointer.cy) : null
    const hit = !!at
    if (at) {
      if (pointer.gs < 0.02) {
        pointer.gx = at[0]
        pointer.gz = at[1]
      }
      pointer.gx += (at[0] - pointer.gx) * 0.16
      pointer.gz += (at[1] - pointer.gz) * 0.16
    }
    pointer.gs += ((hit ? 1 : 0) - pointer.gs) * 0.07
    // Show the survey reticle while a click would send the drone somewhere.
    if (cursorHost && hit !== cursorOn) {
      cursorOn = hit
      cursorHost.style.cursor = hit ? "var(--cursor-scan)" : ""
    }
  }

  /* ---- Drawing ---- */
  const bindAttr = (prog, name, buf, size) => {
    const loc = prog.attr(name)
    if (loc < 0) return
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0)
  }
  const unbindAttrs = (prog, names) =>
    names.forEach(n => {
      const loc = prog.attr(n)
      if (loc >= 0) gl.disableVertexAttribArray(loc)
    })

  const bindScene = (p, alpha) => {
    gl.useProgram(p.program)
    gl.uniformMatrix4fv(p.loc("uView"), false, view)
    gl.uniformMatrix4fv(p.loc("uProj"), false, proj)
    gl.uniform1f(p.loc("uTime"), elapsed)
    gl.uniform1f(p.loc("uSize"), small ? 2.1 : 2.0)
    gl.uniform1f(p.loc("uPixelRatio"), pixelRatio)
    gl.uniform1f(p.loc("uIntro"), intro)
    // One pass across the field every 12 seconds; off the map the rest of the time.
    const sweepT = reducedMotion ? 9 : elapsed % 12
    gl.uniform1f(p.loc("uSweep"), -SIZE_X / 2 - 1.5 + (sweepT / 3.6) * (SIZE_X + 3))
    gl.uniform1f(p.loc("uThemeLight"), colors.light)
    gl.uniform3fv(p.loc("uLight"), light)
    gl.uniform3f(p.loc("uPointer"), pointer.gx, pointer.gz, pointer.gs)
    const age = elapsed - pulse.t0
    gl.uniform4f(p.loc("uPulse"), pulse.x, pulse.z, age, reducedMotion || age > 4 ? 0 : Math.exp(-age * 0.85))
    const clickAge = elapsed - click.t0
    gl.uniform4f(p.loc("uClick"), click.x, click.z, clickAge, clickAge > 3 ? 0 : Math.exp(-clickAge * 1.1))
    gl.uniform4fv(p.loc("uHazards"), hazardsU)
    gl.uniform1fv(p.loc("uResolved"), resolvedU)
    gl.uniform3fv(p.loc("uInk"), colors.ink)
    gl.uniform3fv(p.loc("uAccent"), colors.accent)
    gl.uniform1f(p.loc("uAlpha"), alpha)
    bindAttr(p, "aPos", posBuf, 3)
    bindAttr(p, "aNorm", normBuf, 2)
    bindAttr(p, "aSeen", seenBuf, 1)
    bindAttr(p, "aRand", randBuf, 1)
  }

  const render = () => {
    uploadOverlays()
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.depthMask(true)
    gl.colorMask(true, true, true, true)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.DEPTH_TEST)

    // The surface, depth first and then colour, so that only the nearest slope is shaded. It is pushed
    // back a touch so the points lying on it are not cut in half by it.
    const s = surfaceProg
    bindScene(s, 1 - 0.12 * (1 - colors.light))
    gl.uniform1f(s.loc("uFTime"), elapsed)
    gl.uniform1f(s.loc("uFIntro"), intro)
    gl.uniform1f(s.loc("uFLight"), colors.light)
    gl.uniform1f(s.loc("uFlat"), light[1])
    gl.uniform1f(s.loc("uPx"), pixelRatio)
    // Fewer contour levels where the terrain is drawn small, or they close up into stripes.
    gl.uniform1f(s.loc("uFreq"), small ? 3.8 : 6)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf)
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(1.5, 4)
    gl.depthFunc(gl.LESS)
    gl.colorMask(false, false, false, false)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    gl.colorMask(true, true, true, true)
    gl.depthMask(false)
    gl.depthFunc(gl.LEQUAL)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    gl.disable(gl.POLYGON_OFFSET_FILL)
    unbindAttrs(s, SCENE_ATTRS)

    // The sample points, hidden where a nearer slope stands in front of them.
    const t = pointProg
    bindScene(t, 1 + 1.1 * colors.light)
    gl.drawArrays(gl.POINTS, 0, count)
    unbindAttrs(t, SCENE_ATTRS)
    gl.disable(gl.DEPTH_TEST)

    const o = simpleProg
    gl.useProgram(o.program)
    gl.uniformMatrix4fv(o.loc("uView"), false, view)
    gl.uniformMatrix4fv(o.loc("uProj"), false, proj)
    const draw = (item, mode, opacity, { shape = 0, size = 1, color = colors.ink, first = 0, n = item.n } = {}) => {
      if (opacity < 0.004) return
      gl.uniform3fv(o.loc("uColor"), color)
      gl.uniform1f(o.loc("uOpacity"), opacity)
      gl.uniform1f(o.loc("uShape"), shape)
      gl.uniform1f(o.loc("uPointSize"), size)
      bindAttr(o, "aPos", item.posBuf, 3)
      bindAttr(o, "aAlpha", item.alphaBuf, 1)
      gl.drawArrays(mode, first, n)
    }
    const accent = { color: colors.accent }
    // The drone and its markings arrive once the ground is there to carry them.
    const here = Math.min(1, Math.max(0, (intro - 0.72) / 0.28))
    const looking = phase === "inspect" ? 1 : 0
    const breath = Math.sin(elapsed * 2.4)

    hazards.forEach((h, i) => {
      const live = (1 - h.resolved) * here
      const grow = (elapsed * 0.32 + i * 0.27) % 1
      draw(beacons, gl.LINES, live * (0.55 + 0.25 * Math.sin(elapsed * 3 + i)), { ...accent, first: i * 2, n: 2 })
      draw(sonar, gl.LINE_LOOP, live * (1 - grow) * 0.7, { ...accent, first: i * RING_SEG, n: RING_SEG })
    })
    if (order) draw(flag, gl.LINE_LOOP, 0.9, accent)
    // The craft's shadow only reads on a light page.
    draw(shadow, gl.POINTS, 0.16 * colors.light * here, { shape: 1, size: 20 * pixelRatio })
    draw(trail, gl.LINE_STRIP, 0.75 * here, accent)
    // A second pass as soft dots gives the trail a comet's body.
    draw(trail, gl.POINTS, 0.4 * here, { ...accent, shape: 1, size: 3.2 * pixelRatio })
    // The sensor cone brightens while the drone is looking hard at something.
    draw(cone, gl.TRIANGLE_FAN, (0.16 + looking * (0.16 + 0.06 * Math.sin(elapsed * 9))) * here, accent)
    draw(ring, gl.LINE_LOOP, 0.65 * here, looking ? accent : {})
    draw(craft, gl.POINTS, (0.2 + 0.08 * breath) * here, { ...accent, shape: 1, size: (28 + 4 * breath) * pixelRatio })
    draw(craft, gl.POINTS, here, { shape: 2, size: 21 * pixelRatio })
    draw(craft, gl.POINTS, here, { ...accent, shape: 1, size: 5 * pixelRatio })
    unbindAttrs(o, ["aPos", "aAlpha"])
  }

  const resize = () => {
    canvas.width = Math.round(width() * pixelRatio)
    canvas.height = Math.round(height() * pixelRatio)
    proj = perspective(FOV, width() / height(), 0.1, 60)
    if (!running) render()
  }

  /* ---- Loop ---- */
  let raf = 0
  let last = 0
  let slowFrames = 0

  const frame = now => {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now

    // Adaptive quality: if frames are consistently slow, drop to 1x pixels once.
    if (dt > 0.03 && pixelRatio > 1) {
      if (++slowFrames > 45) {
        pixelRatio = 1
        resize()
      }
    } else slowFrames = Math.max(0, slowFrames - 1)

    elapsed += dt
    intro = Math.min(1, intro + dt / 2.9)
    step(dt, elapsed)
    placeCamera(elapsed)
    render()
  }

  const start = () => {
    if (running || reducedMotion) return
    running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    running = false
    cancelAnimationFrame(raf)
  }

  // Called as the theme attribute changes. Drawing straight away puts the new colours into the very
  // frame the page's theme wipe captures.
  const setTheme = () => {
    colors = readTheme()
    render()
  }

  const onLost = e => {
    e.preventDefault()
    stop()
  }
  canvas.addEventListener("webglcontextlost", onLost)

  // Warm up so the first frame already has a trail. With reduced motion, simulate
  // a longer stretch and leave a single still frame.
  const warm = reducedMotion ? 360 : 120
  for (let i = 0; i < warm; i++) {
    elapsed += 1 / 30
    step(1 / 30, elapsed)
  }
  placeCamera(elapsed)
  resize()

  const dispose = () => {
    stop()
    window.removeEventListener("pointermove", onPointer)
    window.removeEventListener("click", onClick)
    if (cursorHost) cursorHost.style.cursor = ""
    canvas.removeEventListener("webglcontextlost", onLost)
    ;[posBuf, normBuf, seenBuf, randBuf, indexBuf, ...overlays.flatMap(o => [o.posBuf, o.alphaBuf])].forEach(b =>
      gl.deleteBuffer(b),
    )
    ;[surfaceProg, pointProg, simpleProg].forEach(p => gl.deleteProgram(p.program))
  }

  return { start, stop, resize, setTheme, dispose }
}
