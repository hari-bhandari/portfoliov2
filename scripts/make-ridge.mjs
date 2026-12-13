// Regenerate the home page's synthetic survey with node scripts/make-ridge.mjs.
import sharp from "sharp"
import { fileURLToPath } from "node:url"

const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (a, b, t) => a + (b - a) * t
let seed = 517
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const grid = Float32Array.from({ length: 65536 }, random)
const sample = (x, z) => grid[(x & 255) + ((z & 255) << 8)]
function noise(x, z) {
  const i = Math.floor(x)
  const j = Math.floor(z)
  const t = smooth(x - i)
  return mix(mix(sample(i, j), sample(i + 1, j), t), mix(sample(i, j + 1), sample(i + 1, j + 1), t), smooth(z - j))
}

// The summits define a skyline. Warp their slopes into smaller spurs and gullies.
const summits = [
  [102, 220, 118],
  [490, 115, 86],
  [842, 110, 202],
  [1015, 180, 312],
  [1208, 245, 490],
  [1392, 150, 292],
  [1510, 305, 382],
  [929, 430, 280],
  [1270, 620, 336],
  [675, 590, 176],
  [345, 620, 135],
]
function terrain(x, z) {
  const u = x + (noise(x / 160, z / 140) - 0.5) * 104
  const v = z + (noise(x / 110, z / 130) - 0.5) * 94
  let h = 0
  for (const [cx, cz, altitude] of summits) {
    const dx = u - cx
    const dz = v - cz
    h = Math.max(h, altitude - Math.sqrt(dx * dx + dz * dz * 0.76) * 0.95)
  }
  let detail = 0
  let a = (u + v * 0.32) / 148
  let b = (v - u * 0.32) / 175
  for (let scale = 96; scale > 0.7; scale *= 0.51) {
    detail += scale * (0.33 - Math.abs(2 * noise(a, b) - 1))
    ;[a, b] = [1.58 * a + 1.22 * b, 1.58 * b - 1.22 * a]
  }
  return h + detail * (0.58 + h / 720)
}

const scale = 2
const width = 1440 * scale
const height = 900 * scale
const pixels = Buffer.alloc(width * height, 255)
const skyline = new Float32Array(width).fill(height)
const row = new Float32Array(width)
const last = new Float32Array(width)
function ink(x, y, amount) {
  if (y < 0 || y >= height || x < 0 || x >= width) return
  pixels[y * width + x] *= 1 - clamp(amount)
}

// Project front to back, keeping only the visible part of each slice. Lay the
// survey points on the ground plane so they bunch up on foreshortened slopes.
for (let z = 1200; z >= 0; z -= 1.25) {
  for (let i = 0; i < width; i++) row[i] = terrain(i / scale, z)
  for (let i = 0; i < width; i++) {
    const x = i / scale
    const h = row[i]
    const y = (634 + z * 0.45 - h) * scale
    const bottom = skyline[i]
    if (y >= bottom) continue
    skyline[i] = y
    if (y >= height) continue
    const dx = (row[Math.min(i + 5, width - 1)] - row[Math.max(0, i - 5)]) / 5
    const dz = (last[i] - h) / 1.25
    const shade = clamp(0.42 - 0.42 * dx + 0.2 * dz)
    const strength = (0.18 + 0.82 * smooth(z / 340)) * (0.35 + 0.65 * smooth((x - 260) / 620))
    for (let j = Math.floor(y); j < Math.min(height, Math.floor(bottom)); j++) {
      const elevation = h + ((last[i] - h) * (j + 0.5 - y)) / (bottom - y)
      const line = Math.abs(elevation - Math.round(elevation / 10) * 10)
      const contour = clamp(1 - line / (0.42 + 0.36 * Math.abs(dx)))
      ink(i, j, strength * (shade ** 2 * 0.29 + contour * 0.62))
    }
    if (z % 2.5 === 0 && i % 5 === 0) {
      const r = (0.75 + shade * 1.45) * (0.6 + random() * 0.65)
      const px = i + random() * 2 - 1
      const py = y + random() * 2 - 1
      for (let k = -2; k <= 2; k++) {
        for (let l = -2; l <= 2; l++) {
          ink(i + k, Math.round(y) + l, strength * clamp(r - Math.hypot(i + k - px, Math.round(y) + l - py) + 0.4))
        }
      }
    }
  }
  last.set(row)
}

const image = sharp(pixels, { raw: { width, height, channels: 1 } })
for (const size of [1440, 2400]) {
  await image
    .clone()
    .resize(size)
    .webp({ quality: 82 })
    .toFile(fileURLToPath(new URL(`../static/ridge${size === 1440 ? "-small" : ""}.webp`, import.meta.url)))
}
