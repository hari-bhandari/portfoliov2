// Regenerates the favicon source and the Open Graph image from the logo mark.
// Usage: node scripts/make-assets.mjs
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const BG = "#ffffff"
const INK = "#101418"
const MUTED = "#4d555e"
const ACCENT = "#e4480c"

// The artwork lives in the component; pull the template out so there is one source of truth.
const src = readFileSync(new URL("../src/components/LogoMark.js", import.meta.url), "utf8")
const colors = Object.fromEntries(
  [...src.match(/logoColors = \{([^}]+)\}/)[1].matchAll(/(\w+): "([^"]+)"/g)].map(([, k, v]) => [k, v]),
)
const logo = src.match(/logoSvgBody = [^`]+`([\s\S]+?)`/)[1].replace(/\$\{(\w+)\}/g, (_, k) => colors[k])

const out = rel => fileURLToPath(new URL(rel, import.meta.url))

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 32 32">${logo}</svg>`
await sharp(Buffer.from(icon), { density: 300 }).resize(512, 512).png().toFile(out("../src/images/icon.png"))

// A few contour lines stand in for the terrain figure on the home page.
const contours = Array.from({ length: 10 }, (_, i) => {
  const y = 330 + i * 30
  const amp = 30 + i * 4
  return `<path d="M620 ${y} C 760 ${y - amp}, 900 ${y + amp}, 1040 ${y - amp * 0.4} S 1180 ${y + amp * 0.6}, 1280 ${y}" fill="none" stroke="${INK}" stroke-opacity="${0.1 + i * 0.03}" stroke-width="1.2"/>`
}).join("")

const sans = "'Segoe UI', 'Helvetica Neue', Arial, 'Liberation Sans', sans-serif"

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BG}"/>
  ${contours}
  <circle cx="1010" cy="405" r="9" fill="${ACCENT}"/>
  <g transform="translate(80 72) scale(1.6)">${logo}</g>
  <text x="80" y="340" font-family="${sans}" font-weight="700" font-size="112" fill="${INK}" letter-spacing="-4">Hari Bhandari</text>
  <rect x="80" y="372" width="420" height="6" fill="${ACCENT}"/>
  <text x="80" y="452" font-family="${sans}" font-size="34" fill="${MUTED}">PhD researcher in Safe AI, University of York</text>
  <text x="80" y="500" font-family="${sans}" font-size="34" fill="${MUTED}">Senior software engineer</text>
  <text x="80" y="566" font-family="${sans}" font-size="24" fill="${MUTED}">haribhandari.me</text>
</svg>`

await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(out("../static/og.png"))

// A portrait at a stable URL, for the Person record that search engines read (see Seo.js).
await sharp(out("../src/images/profile/Hari_Bhandari.png"))
  .resize(960, 1200, { fit: "cover", position: "centre" })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out("../static/hari-bhandari.jpg"))

console.log("Wrote src/images/icon.png, static/og.png and static/hari-bhandari.jpg")
