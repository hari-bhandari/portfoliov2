import React, { useEffect, useMemo, useRef, useState } from "react"
import styled from "styled-components"
import { bp } from "./ui"
import { prefersReducedMotion } from "../hooks/motion"

/*
 * A toy version of the question SafeScout asks: with one battery, where is a second look worth it?
 * The detector has called every square clear. Each call has an uncertainty and each square a
 * consequence if a hazard is missed, so the risk of a miss is P(miss) x consequence.
 * Everything is generated from a seed, so the server and the browser draw the same map.
 */

const COLS = 10
const ROWS = 8
const BUDGET = 16
const BASE = (ROWS - 1) * COLS // bottom-left square, where the drone takes off

const rng = seed => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const xy = i => [i % COLS, Math.floor(i / COLS)]
const dist = (a, b) => {
  const [ax, ay] = xy(a)
  const [bx, by] = xy(b)
  return Math.hypot(ax - bx, ay - by)
}
const cost = (from, to) => 1 + 0.3 * dist(from, to)

// A smooth field made from a few soft bumps.
const field = (rand, bumps, spread) => {
  const pts = Array.from({ length: bumps }, () => [rand() * COLS, rand() * ROWS, 0.5 + rand() * 0.5])
  return i => {
    const [x, y] = xy(i)
    return clamp(pts.reduce((v, [px, py, h]) => v + h * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / spread), 0))
  }
}

const makeMap = seed => {
  const rand = rng(seed)
  const uncertain = field(rand, 4, 5)
  const settled = field(rand, 2, 3.2)
  const roadRow = 1 + Math.floor(rand() * (ROWS - 2))
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => {
    const [, y] = xy(i)
    const u = clamp(0.06 + uncertain(i) * 0.9 + (rand() - 0.5) * 0.08, 0.04, 0.96)
    const road = y === roadRow ? 0.35 : 0
    const c = clamp(0.08 + settled(i) * 0.95 + road + (rand() - 0.5) * 0.06, 0.05, 1)
    const pMiss = 0.02 + 0.3 * u
    return { u, c, pMiss, risk: pMiss * c, hazard: rand() < pMiss, village: settled(i) > 0.62, road: y === roadRow }
  })
  const total = cells.reduce((n, cell) => n + cell.risk, 0)
  return { cells, total, hazards: cells.filter(cell => cell.hazard).length }
}

// Flies greedily: always the square with the best score per unit of battery that is still affordable.
const flyGreedy = (map, score) => {
  const path = []
  let pos = BASE
  let left = BUDGET
  for (;;) {
    let best = -1
    let bestV = 0
    map.cells.forEach((cell, i) => {
      if (path.includes(i)) return
      const k = cost(pos, i)
      if (k > left) return
      const v = score(cell) / k
      if (v > bestV) {
        bestV = v
        best = i
      }
    })
    if (best < 0) return path
    left -= cost(pos, best)
    pos = best
    path.push(best)
  }
}

// Flies a plain lawnmower sweep from the base, which is what you do if you trust nothing.
const flySweep = () => {
  const path = []
  let pos = BASE
  let left = BUDGET
  for (let row = ROWS - 1; row >= 0; row--) {
    const leftToRight = (ROWS - 1 - row) % 2 === 0
    for (let n = 0; n < COLS; n++) {
      const i = row * COLS + (leftToRight ? n : COLS - 1 - n)
      const k = cost(pos, i)
      if (k > left) return path
      left -= k
      pos = i
      path.push(i)
    }
  }
  return path
}

const removed = (map, path) => path.reduce((n, i) => n + map.cells[i].risk, 0) / map.total
const spent = path => path.reduce((n, i, k) => n + cost(k ? path[k - 1] : BASE, i), 0)
const pct = v => `${Math.round(v * 100)}%`

const LENSES = [
  { key: "u", label: "Uncertainty", hint: "How unsure the detector is about each square." },
  { key: "c", label: "Consequence", hint: "What a missed hazard would cost: villages and the road matter most." },
  { key: "risk", label: "Risk", hint: "Chance of a miss times its consequence. This is what the planner flies on." },
]

const Wrap = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);

  ${bp.md} {
    grid-template-columns: minmax(0, 1fr);
  }
`

const Board = styled.div`
  position: relative;
  padding: clamp(14px, 2.4vw, 28px);
  border-right: 1px solid var(--line-strong);

  ${bp.md} {
    border-right: 0;
    border-bottom: 1px solid var(--line-strong);
  }

  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 14px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-muted);
  }
  .lenses {
    display: flex;
    border: 1px solid var(--line-strong);
  }
  .lenses button {
    min-height: 44px;
    padding: 0 clamp(7px, 2.4vw, 12px);
    border: 0;
    border-right: 1px solid var(--line-strong);
    background: transparent;
    color: var(--text);
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    cursor: var(--cursor-link);
    transition:
      color 0.2s,
      background-color 0.2s;
  }
  .lenses button:last-child {
    border-right: 0;
  }
  .lenses button[aria-pressed="true"] {
    background: var(--text);
    color: var(--bg);
  }
  .hint {
    margin-top: 12px;
    min-height: 2.6em;
    font-size: 14px;
    color: var(--text-muted);
  }
`

const Grid = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(${COLS}, minmax(0, 1fr));
  gap: 1px;
  background: var(--line-strong);
  border: 1px solid var(--line-strong);

  button {
    position: relative;
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    background: color-mix(in srgb, var(--accent) var(--pct), var(--surface));
    cursor: var(--cursor-scan);
    transition: background-color 0.35s var(--ease);
  }
  button:focus-visible {
    outline: 2px solid var(--text);
    outline-offset: -2px;
    border-radius: 0;
    z-index: 2;
  }
  button[data-out="true"] {
    cursor: not-allowed;
  }
  button[data-out="true"]::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--surface);
    opacity: 0.55;
  }
  /* Villages are drawn in every lens, so consequence can be read off the map itself. */
  button[data-village="true"]::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 22%;
    height: 22%;
    transform: translate(-50%, -50%);
    border: 1.5px solid var(--text);
    background: var(--surface);
  }
  button[data-seen="clear"],
  button[data-seen="hazard"] {
    cursor: var(--cursor-arrow);
  }
  button[data-seen="clear"] {
    background: var(--surface-2);
  }
  button[data-seen="hazard"] {
    background: var(--text);
  }
  button[data-seen]::before {
    content: "";
    position: absolute;
    inset: 0;
    width: auto;
    height: auto;
    transform: none;
    border: 0;
    background: none;
    display: grid;
    place-items: center;
    font-family: var(--font-mono);
    font-size: clamp(11px, 1.6vw, 16px);
    animation: stamp 0.35s var(--ease) both;
  }
  button[data-seen="clear"]::before {
    content: "✓";
    color: var(--text-faint);
  }
  button[data-seen="hazard"]::before {
    content: "!";
    font-weight: 700;
    color: var(--accent);
  }
  @keyframes stamp {
    from {
      transform: scale(1.8);
      opacity: 0;
    }
  }

  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  .route {
    fill: none;
    stroke: var(--text);
    stroke-width: 0.045;
    stroke-dasharray: 0.12 0.1;
  }
  .drone {
    fill: var(--surface);
    stroke: var(--text);
    stroke-width: 0.045;
    transition: transform 0.35s var(--ease);
  }
  .base {
    fill: none;
    stroke: var(--text);
    stroke-width: 0.025;
    stroke-dasharray: 0.08 0.06;
  }
`

const Panel = styled.div`
  display: grid;
  align-content: start;

  > div {
    padding: clamp(16px, 2.4vw, 26px);
    border-bottom: 1px solid var(--line-strong);
  }
  > div:last-child {
    border-bottom: 0;
  }
  .label {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }
  .label b {
    font-weight: 500;
    color: var(--text);
  }
  .meter {
    height: 10px;
    border: 1px solid var(--line-strong);
  }
  .meter i {
    display: block;
    height: 100%;
    background: var(--text);
    transform-origin: left;
    transform: scaleX(var(--v));
    transition: transform 0.4s var(--ease);
  }
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }
  dt {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-faint);
  }
  dd {
    margin: 2px 0 0;
    font-family: var(--font-display);
    font-size: clamp(22px, 2.4vw, 30px);
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }
  dd[data-key="true"] {
    color: var(--accent-ink);
  }
  .rows {
    display: grid;
    gap: 10px;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 9.5em) minmax(0, 1fr) 3.2em;
    gap: 12px;
    align-items: center;
    font-size: 14px;
    color: var(--text-muted);
  }
  .row span:last-child {
    text-align: right;
    font-family: var(--font-mono);
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }
  .row i {
    display: block;
    height: 8px;
    background: var(--line-strong);
    transform-origin: left;
    transform: scaleX(var(--v));
    transition: transform 0.5s var(--ease);
  }
  .row[data-you="true"] {
    color: var(--text);
    font-weight: 600;
  }
  .row[data-you="true"] i {
    background: var(--accent);
  }
  .verdict {
    margin-top: 14px;
    font-size: 15px;
    color: var(--text);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .actions button {
    min-height: 44px;
    padding: 0 18px;
    border: 1px solid var(--line-strong);
    border-radius: var(--pill);
    background: transparent;
    color: var(--text);
    font-size: 14.5px;
    font-weight: 500;
    cursor: var(--cursor-link);
    transition:
      background-color 0.25s var(--ease),
      color 0.25s var(--ease);
  }
  .actions button:hover:not(:disabled),
  .actions button[data-primary="true"] {
    background: var(--text);
    color: var(--bg);
  }
  .actions button[data-primary="true"]:hover:not(:disabled) {
    background: var(--accent-ink);
    border-color: var(--accent-ink);
    color: var(--on-accent);
  }
  .actions button:disabled {
    opacity: 0.45;
    cursor: var(--cursor-arrow);
  }
  .note {
    font-size: 13.5px;
    color: var(--text-muted);
  }
`

const Playground = () => {
  const [seed, setSeed] = useState(11)
  const [lens, setLens] = useState("u")
  const [path, setPath] = useState([])
  const [focus, setFocus] = useState(BASE)
  const [flying, setFlying] = useState(false)
  const cellRefs = useRef([])
  const timer = useRef(0)

  const map = useMemo(() => makeMap(seed), [seed])
  const rivals = useMemo(
    () => ({
      risk: flyGreedy(map, cell => cell.risk),
      uncertain: flyGreedy(map, cell => cell.u),
      sweep: flySweep(),
    }),
    [map],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  const pos = path.length ? path[path.length - 1] : BASE
  const left = BUDGET - spent(path)
  const canReach = i => !path.includes(i) && cost(pos, i) <= left + 1e-9
  const done = !map.cells.some((_, i) => canReach(i))
  const mine = removed(map, path)
  const best = removed(map, rivals.risk)
  const found = path.filter(i => map.cells[i].hazard).length

  const reset = () => {
    clearTimeout(timer.current)
    setFlying(false)
    setPath([])
  }
  const inspect = i => {
    if (flying || !canReach(i)) return
    setPath(p => [...p, i])
  }
  const newTerrain = () => {
    reset()
    setSeed(s => s + 1)
  }
  const watch = () => {
    reset()
    setLens("risk")
    const route = rivals.risk
    if (prefersReducedMotion()) {
      setPath(route)
      return
    }
    setFlying(true)
    const step = n => {
      setPath(route.slice(0, n))
      if (n < route.length) timer.current = setTimeout(() => step(n + 1), 320)
      else setFlying(false)
    }
    timer.current = setTimeout(() => step(1), 250)
  }

  // Arrow keys move around the map, so it is one tab stop rather than eighty.
  const onKeyDown = e => {
    const [x, y] = xy(focus)
    const next = {
      ArrowLeft: x > 0 ? focus - 1 : focus,
      ArrowRight: x < COLS - 1 ? focus + 1 : focus,
      ArrowUp: y > 0 ? focus - COLS : focus,
      ArrowDown: y < ROWS - 1 ? focus + COLS : focus,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    setFocus(next)
    cellRefs.current[next] && cellRefs.current[next].focus()
  }

  const shown = map.cells[focus]
  const lensInfo = LENSES.find(l => l.key === lens)
  const point = i => {
    const [x, y] = xy(i)
    return `${x + 0.5},${y + 0.5}`
  }
  const [dx, dy] = xy(pos)

  const verdict = !done
    ? "Keep going until the battery runs out."
    : mine >= best - 0.005
      ? "You matched or beat the risk-aware planner on this map."
      : `The risk-aware planner removed ${pct(best - mine)} more of the risk with the same battery.`

  return (
    <Wrap>
      <Board>
        <div className="bar">
          <span>Survey map · sheet {String(seed).padStart(3, "0")}</span>
          <div className="lenses" role="group" aria-label="Map lens">
            {LENSES.map(l => (
              <button key={l.key} type="button" aria-pressed={lens === l.key} onClick={() => setLens(l.key)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <Grid
          role="group"
          aria-label="Terrain squares. Use the arrow keys to move and Enter to inspect."
          onKeyDown={onKeyDown}
        >
          {map.cells.map((cell, i) => {
            const seen = path.includes(i) ? (cell.hazard ? "hazard" : "clear") : undefined
            const [x, y] = xy(i)
            const value = lens === "risk" ? cell.risk / 0.32 : cell[lens] ** 1.4
            return (
              <button
                key={i}
                ref={el => (cellRefs.current[i] = el)}
                type="button"
                tabIndex={i === focus ? 0 : -1}
                data-seen={seen}
                data-village={cell.village}
                data-out={!seen && !canReach(i)}
                aria-disabled={!canReach(i)}
                aria-label={`Row ${y + 1}, column ${x + 1}. ${
                  seen ? (seen === "hazard" ? "Inspected: hazard found." : "Inspected: clear.") : ""
                } Uncertainty ${pct(cell.u)}, consequence ${pct(cell.c)}, risk of a miss ${pct(cell.risk)}.`}
                style={{ "--pct": pct(clamp(value) * 0.92) }}
                onClick={() => inspect(i)}
                onMouseEnter={() => setFocus(i)}
                onFocus={() => setFocus(i)}
              />
            )
          })}
          <svg viewBox={`0 0 ${COLS} ${ROWS}`} preserveAspectRatio="none" aria-hidden="true">
            <rect className="base" x={0.14} y={ROWS - 0.86} width="0.72" height="0.72" />
            {path.length > 0 && <polyline className="route" points={[BASE, ...path].map(point).join(" ")} />}
            <g className="drone" style={{ transform: `translate(${dx + 0.5}px, ${dy + 0.5}px)` }}>
              <path d="M0 -0.19 L0.19 0 L0 0.19 L-0.19 0 Z" />
            </g>
          </svg>
        </Grid>
        <p className="hint">
          {lensInfo.hint} Squares marked with a small box are villages. Greyed-out squares are beyond the battery.
        </p>
      </Board>

      <Panel>
        <div>
          <div className="label">
            <span>Battery</span>
            <b>
              {Math.max(0, left).toFixed(1)} of {BUDGET}
            </b>
          </div>
          <div className="meter">
            <i style={{ "--v": clamp(left / BUDGET) }} />
          </div>
        </div>
        <div>
          <div className="label">
            <span>This square</span>
            <b>
              Row {xy(focus)[1] + 1} · Col {xy(focus)[0] + 1}
            </b>
          </div>
          <dl>
            <div>
              <dt>Unsure</dt>
              <dd>{pct(shown.u)}</dd>
            </div>
            <div>
              <dt>Impact</dt>
              <dd>{pct(shown.c)}</dd>
            </div>
            <div>
              <dt>Risk</dt>
              <dd data-key="true">{pct(shown.risk)}</dd>
            </div>
            <div>
              <dt>Cost</dt>
              <dd>{cost(pos, focus).toFixed(1)}</dd>
            </div>
          </dl>
        </div>
        <div aria-live="polite">
          <div className="label">
            <span>Risk removed</span>
            <b>
              Hazards found {found} of {map.hazards}
            </b>
          </div>
          <div className="rows">
            {[
              { name: "You", v: mine, you: true },
              { name: "Risk-aware planner", v: best },
              { name: "Uncertainty only", v: removed(map, rivals.uncertain) },
              { name: "Blind sweep", v: removed(map, rivals.sweep) },
            ].map(r => (
              <div className="row" key={r.name} data-you={!!r.you}>
                <span>{r.name}</span>
                <i style={{ "--v": clamp(r.v / Math.max(best, mine, 0.01)) }} />
                <span>{pct(r.v)}</span>
              </div>
            ))}
          </div>
          <p className="verdict">{verdict}</p>
        </div>
        <div>
          <div className="actions">
            <button type="button" data-primary="true" onClick={watch} disabled={flying}>
              Watch the planner fly
            </button>
            <button type="button" onClick={reset} disabled={!path.length}>
              Reset
            </button>
            <button type="button" onClick={newTerrain}>
              New terrain
            </button>
          </div>
        </div>
        <div>
          <p className="note">
            A toy model, built for intuition: the numbers are invented and the planner is a simple greedy rule. It is
            not SafeScout, and nothing here is a result.
          </p>
        </div>
      </Panel>
    </Wrap>
  )
}

export default Playground
