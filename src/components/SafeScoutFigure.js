import React, { useEffect, useState } from "react"
import styled from "styled-components"
import { bp } from "./ui"
import { useInView, useReducedMotion } from "../hooks/motion"

/**
 * Figure 1, "How SafeScout works", as a small interactive walk-through.
 * A drone visits five sites. At each one it estimates the hazard and how sure it is,
 * the runtime monitors report, and a decision follows. Every number here is
 * illustrative: it explains the planned decision logic and is not a result.
 */

const SITES = [
  {
    name: "Ridge road",
    x: 92,
    y: 250,
    u: 0.12,
    c: 0.85,
    flags: [],
    decision: "complete",
    why: "Confident, and every monitor is within its limit. The site is cleared.",
  },
  {
    name: "Terraced slope",
    x: 214,
    y: 148,
    u: 0.62,
    c: 0.9,
    flags: [],
    decision: "reimage",
    why: "Unsure, above a road and houses. Worth the battery to look again from a new viewpoint.",
  },
  {
    name: "River bend",
    x: 318,
    y: 262,
    u: 0.3,
    c: 0.18,
    flags: [],
    decision: "complete",
    why: "Some doubt, but little would be harmed by a miss. The budget is better spent elsewhere.",
  },
  {
    name: "Village edge",
    x: 420,
    y: 120,
    u: 0.7,
    c: 0.95,
    flags: ["Perception", "Visibility"],
    decision: "handoff",
    why: "The monitor no longer trusts this drone's evidence here. A second drone with a different view takes the site.",
  },
  {
    name: "Upper scarp",
    x: 500,
    y: 226,
    u: 0.55,
    c: 0.4,
    flags: ["Wind", "Battery"],
    decision: "refer",
    why: "Outside the limits the safety case covers. The drone returns and tells the operator why.",
  },
]

const MONITORS = ["Perception", "Visibility", "Wind", "Battery"]

const DECISIONS = {
  complete: { label: "Complete", note: "Site cleared", tone: "live" },
  reimage: { label: "Re-image", note: "New viewpoint · step 2, RQ2", tone: "accent" },
  handoff: { label: "Second drone", note: "Hand over · step 4, RQ3", tone: "signal" },
  refer: { label: "Refer to operator", note: "Hold or return · step 3", tone: "warn" },
}

const Wrap = styled.figure`
  margin: 0;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: var(--shadow);
  overflow: hidden;
`

const Lanes = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

const LaneLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-faint);

  b {
    font-weight: 500;
    color: var(--text-muted);
  }
`

const MapLane = styled.div`
  position: relative;
  padding: 20px 20px 8px;
  border-right: 1px solid var(--line);
  background:
    radial-gradient(circle at 1px 1px, var(--line) 1px, transparent 0) 0 0 / 20px 20px,
    var(--bg-soft);

  ${bp.md} {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .contour {
    fill: none;
    stroke: var(--line-strong);
    stroke-width: 1;
    opacity: 0.6;
  }
  .route {
    fill: none;
    stroke: var(--text-faint);
    stroke-width: 1.2;
    stroke-dasharray: 3 6;
    opacity: 0.7;
  }
  .flown {
    fill: none;
    stroke: var(--accent);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - var(--flown, 0));
    transition: stroke-dashoffset 1.1s var(--ease-in-out);
  }
  .site circle.halo {
    fill: var(--accent);
    opacity: calc(var(--risk) * 0.32);
    transition: opacity 0.5s var(--ease);
  }
  .site circle.dot {
    fill: var(--surface);
    stroke: var(--text-faint);
    stroke-width: 1.4;
    transition:
      stroke 0.4s var(--ease),
      fill 0.4s var(--ease);
  }
  .site[data-state="active"] circle.dot {
    stroke: var(--accent);
    fill: var(--accent);
  }
  .site[data-state="done"] circle.dot {
    stroke: var(--text-muted);
    fill: var(--text-muted);
  }
  .site text {
    font-family: var(--font-mono);
    font-size: 10px;
    fill: var(--text-faint);
    transition: fill 0.4s var(--ease);
  }
  .site[data-state="active"] text {
    fill: var(--text);
  }
  /* At phone widths the labels would be too small to read; the panel below names the site. */
  ${bp.sm} {
    .site text {
      display: none;
    }
  }
  .site {
    cursor: var(--cursor-scan);
  }
  .drone {
    transition: transform 1.1s var(--ease-in-out);
  }
  .drone .body {
    fill: var(--text);
  }
  .drone .ping {
    fill: none;
    stroke: var(--accent);
    stroke-width: 1.2;
    transform-box: fill-box;
    transform-origin: center;
    animation: ping 2.2s var(--ease) infinite;
  }
  .second {
    opacity: 0;
    transition:
      transform 1.2s var(--ease-in-out) 0.25s,
      opacity 0.5s var(--ease);
  }
  .second[data-on="true"] {
    opacity: 1;
  }
  .second .body {
    fill: var(--signal);
  }
  .second line {
    stroke: var(--signal);
    stroke-width: 1;
    stroke-dasharray: 2 4;
  }
  @keyframes ping {
    from {
      transform: scale(0.5);
      opacity: 0.9;
    }
    to {
      transform: scale(2.4);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .drone .ping {
      animation: none;
      opacity: 0.5;
    }
  }
`

const Budget = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-faint);

  i {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: var(--line-strong);
    position: relative;
    overflow: hidden;
  }
  i::after {
    content: "";
    position: absolute;
    inset: 0;
    transform-origin: left;
    transform: scaleX(var(--v));
    background: var(--text-muted);
    transition: transform 1.1s var(--ease-in-out);
  }
`

const Panel = styled.div`
  padding: 20px;
  display: grid;
  gap: 18px;
  align-content: start;

  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 28px;
    letter-spacing: -0.015em;
    line-height: 1.1;
    margin-top: 8px;
  }
`

const Meters = styled.dl`
  margin: 0;
  display: grid;
  gap: 12px;

  div {
    display: grid;
    grid-template-columns: 112px 1fr 40px;
    align-items: center;
    gap: 12px;
  }
  dt {
    font-size: 14px;
    color: var(--text-muted);
  }
  dd {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 12px;
    text-align: right;
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
  i {
    height: 6px;
    border-radius: 3px;
    background: var(--bg-soft);
    border: 1px solid var(--line);
    position: relative;
    overflow: hidden;
  }
  i::after {
    content: "";
    position: absolute;
    inset: 0;
    transform-origin: left;
    transform: scaleX(var(--v));
    background: var(--text-muted);
    transition: transform 0.8s var(--ease);
  }
  .risk dt {
    color: var(--text);
    font-weight: 500;
  }
  .risk i::after {
    background: var(--accent);
  }
  .risk dd {
    color: var(--accent-ink);
  }
`

const Monitors = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;

  ${bp.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  li {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 9px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--line);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-muted);
    transition:
      border-color 0.4s var(--ease),
      background-color 0.4s var(--ease),
      color 0.4s var(--ease);
  }
  li::before {
    content: "";
    flex: none;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--live);
    transition: background-color 0.4s var(--ease);
  }
  li[data-flag="true"] {
    border-color: var(--warn);
    color: var(--text);
    background: color-mix(in srgb, var(--warn) 10%, transparent);
  }
  li[data-flag="true"]::before {
    background: var(--warn);
    border-radius: 1px;
    transform: rotate(45deg);
  }
`

const Decision = styled.div`
  --tone: var(--live);
  &[data-tone="accent"] {
    --tone: var(--accent);
  }
  &[data-tone="signal"] {
    --tone: var(--signal);
  }
  &[data-tone="warn"] {
    --tone: var(--warn);
  }
  display: grid;
  gap: 6px;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid color-mix(in srgb, var(--tone) 55%, transparent);
  background: color-mix(in srgb, var(--tone) 9%, transparent);
  transition:
    border-color 0.5s var(--ease),
    background-color 0.5s var(--ease);

  strong {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    font-size: 18px;
    font-weight: 600;
  }
  strong span {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  p {
    font-size: 15px;
    line-height: 1.5;
    color: var(--text-muted);
    min-height: 4.5em;
  }
`

const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid var(--line);

  ol {
    list-style: none;
    display: flex;
    gap: 6px;
  }
  button {
    min-width: 44px;
    height: 44px;
    padding: 0 12px;
    border-radius: var(--pill);
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: 12px;
    cursor: var(--cursor-link);
    transition:
      color 0.3s var(--ease),
      border-color 0.3s var(--ease),
      background-color 0.3s var(--ease);
  }
  button:hover {
    color: var(--text);
    border-color: var(--line-strong);
  }
  button[aria-current="step"] {
    color: var(--bg);
    background: var(--text);
    border-color: var(--text);
  }
`

const Caption = styled.figcaption`
  padding: 14px 20px 18px;
  border-top: 1px solid var(--line);
  font-size: 14px;
  line-height: 1.55;
  color: var(--text-muted);

  b {
    font-weight: 500;
    color: var(--text);
  }
`

const route = SITES.map((s, i) => `${i ? "L" : "M"}${s.x},${s.y}`).join(" ")
const pct = n => `${Math.round(n * 100)}%`

const SafeScoutFigure = ({ caption }) => {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [ref, inView] = useInView({ once: false, threshold: 0.3 })
  const reduced = useReducedMotion()
  const site = SITES[active]
  const risk = site.u * site.c
  const decision = DECISIONS[site.decision]
  const auto = playing && inView && !reduced

  useEffect(() => {
    if (!auto) return undefined
    const id = setTimeout(() => setActive(a => (a + 1) % SITES.length), 4200)
    return () => clearTimeout(id)
  }, [auto, active])

  const pick = i => {
    setPlaying(false)
    setActive(i)
  }

  const handoff = site.decision === "handoff"

  return (
    <Wrap ref={ref} data-reveal="scale">
      <Lanes>
        <MapLane>
          <LaneLabel>
            <b>Mission plan</b>
            <span>
              Site {active + 1} of {SITES.length}
            </span>
          </LaneLabel>
          <svg viewBox="0 0 580 330" role="img" aria-label="Map of five inspection sites visited in order by a drone">
            <path className="contour" d="M-10,300 C80,240 150,300 240,250 S400,300 590,220" />
            <path className="contour" d="M-10,250 C70,190 160,240 250,190 S420,230 590,160" />
            <path className="contour" d="M-10,190 C80,130 170,170 270,120 S440,150 590,90" />
            <path className="contour" d="M-10,130 C90,70 180,100 290,60 S460,80 590,30" />
            <path className="route" d={route} />
            <path className="flown" d={route} pathLength="1" style={{ "--flown": active / (SITES.length - 1) }} />
            {SITES.map((s, i) => (
              <g
                key={s.name}
                className="site"
                data-state={i === active ? "active" : i < active ? "done" : "todo"}
                style={{ "--risk": s.u * s.c }}
                onClick={() => pick(i)}
                aria-hidden="true"
              >
                <circle className="halo" cx={s.x} cy={s.y} r={14 + s.c * 22} />
                <circle className="dot" cx={s.x} cy={s.y} r="5" />
                <text x={s.x} y={s.y + 26 + s.c * 14} textAnchor="middle">
                  {s.name}
                </text>
              </g>
            ))}
            <g
              className="second"
              data-on={handoff}
              style={{
                transform: handoff ? `translate(${site.x + 46}px, ${site.y - 44}px)` : "translate(560px, 20px)",
              }}
            >
              <line x1="0" y1="0" x2="-40" y2="38" />
              <rect className="body" x="-5" y="-5" width="10" height="10" rx="2" transform="rotate(45)" />
            </g>
            <g className="drone" style={{ transform: `translate(${site.x}px, ${site.y - 20}px)` }}>
              <circle className="ping" r="9" />
              <rect className="body" x="-5" y="-5" width="10" height="10" rx="2" transform="rotate(45)" />
            </g>
          </svg>
          <Budget style={{ "--v": 1 - (active / (SITES.length - 1)) * 0.82 }}>
            Flight budget <i />
          </Budget>
        </MapLane>

        <Panel aria-live={playing ? "off" : "polite"}>
          <div>
            <LaneLabel>
              <b>Inspection review</b>
              <span>Illustrative values</span>
            </LaneLabel>
            <h3>{site.name}</h3>
          </div>
          <Meters>
            <div>
              <dt>Uncertainty</dt>
              <i style={{ "--v": site.u }} />
              <dd>{pct(site.u)}</dd>
            </div>
            <div>
              <dt>Consequence</dt>
              <i style={{ "--v": site.c }} />
              <dd>{pct(site.c)}</dd>
            </div>
            <div className="risk">
              <dt>Risk of a miss</dt>
              <i style={{ "--v": risk }} />
              <dd>{pct(risk)}</dd>
            </div>
          </Meters>
          <div>
            <LaneLabel style={{ marginBottom: 10 }}>
              <b>Runtime assurance</b>
              <span>{site.flags.length ? `${site.flags.length} outside limits` : "Within limits"}</span>
            </LaneLabel>
            <Monitors>
              {MONITORS.map(m => {
                const flag = site.flags.includes(m)
                return (
                  <li key={m} data-flag={flag}>
                    {m}
                    <span className="visually-hidden">{flag ? ": outside limits" : ": within limits"}</span>
                  </li>
                )
              })}
            </Monitors>
          </div>
          <Decision data-tone={decision.tone}>
            <strong>
              {decision.label} <span>{decision.note}</span>
            </strong>
            <p>{site.why}</p>
          </Decision>
        </Panel>
      </Lanes>

      <Controls>
        <ol aria-label="Inspection sites">
          {SITES.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-current={i === active ? "step" : undefined}
                aria-label={`Site ${i + 1}: ${s.name}`}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        {!reduced && (
          <button type="button" onClick={() => setPlaying(p => !p)} aria-pressed={!playing}>
            {playing ? "Pause" : "Play"}
          </button>
        )}
      </Controls>

      {caption && <Caption>{caption}</Caption>}
    </Wrap>
  )
}

export default SafeScoutFigure
