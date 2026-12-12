import React, { useEffect, useState } from "react"
import styled from "styled-components"
import experience from "../content/experience.json"
import integrations from "../content/integrations.json"
import { bp, cardSurface } from "./ui"
import { CountUp, Marquee } from "./motion"
import { useInView, useReducedMotion, useScrollProgress } from "../hooks/motion"

export const integrationCount = integrations.categories.reduce((n, c) => n + c.items.length, 0)

/* ---------- Career journey: one company, four roles ---------- */

const JourneyList = styled.ol`
  --p: 1;
  list-style: none;
  position: relative;
  display: grid;

  &::before,
  &::after {
    content: "";
    position: absolute;
    left: 7px;
    top: 12px;
    bottom: 12px;
    width: 1px;
    background: var(--line-strong);
  }
  &::after {
    background: var(--accent);
    transform-origin: top;
    transform: scaleY(var(--p));
  }

  > li {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
    gap: 12px 48px;
    padding: 0 0 clamp(40px, 6vw, 64px) 44px;

    ${bp.md} {
      grid-template-columns: 1fr;
    }
  }
  > li:last-child {
    padding-bottom: 0;
  }
  > li::before {
    content: "";
    position: absolute;
    z-index: 1;
    left: 0;
    top: 8px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    background: var(--bg);
  }
  > li[data-current="true"]::before {
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 0 0 6px var(--accent-soft);
  }

  .role {
    display: grid;
    gap: 8px;
    align-content: start;
  }
  time {
    font-family: var(--font-mono);
    font-size: 12.5px;
    color: var(--text-muted);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(26px, 2.8vw, 36px);
    line-height: 1.1;
    letter-spacing: -0.02em;
  }
  .badge {
    justify-self: start;
    padding: 4px 10px;
    border-radius: var(--pill);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--accent-ink);
    background: var(--accent-soft);
  }
  .note {
    font-size: 15.5px;
    color: var(--text-muted);
    max-width: 36ch;
  }
  ul {
    list-style: none;
    display: grid;
    border-top: 1px solid var(--line);
  }
  ul li {
    position: relative;
    padding: 13px 0 13px 26px;
    border-bottom: 1px solid var(--line);
    font-size: 16px;
    color: var(--text-muted);
  }
  ul li::before {
    content: "";
    position: absolute;
    left: 2px;
    top: 1.55em;
    width: 12px;
    height: 1px;
    background: var(--accent);
  }
`

export const Journey = () => {
  const ref = useScrollProgress({ name: "--p", start: 0.7, end: 0.5 })
  return (
    <JourneyList ref={ref}>
      {experience.journey.map(j => (
        <li key={j.title} data-current={!!j.current}>
          <div className="role" data-reveal>
            <time>{j.period}</time>
            <h3>{j.title}</h3>
            {j.current && <span className="badge">Current role</span>}
            {j.note && <p className="note">{j.note}</p>}
          </div>
          <ul data-reveal style={{ "--i": 1 }}>
            {j.shipped.map(s => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </li>
      ))}
    </JourneyList>
  )
}

/* ---------- Compact role ladder (home page) ---------- */

const LadderList = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  position: relative;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  li {
    position: relative;
    padding: 28px 20px 0 0;
    display: grid;
    gap: 8px;
    align-content: start;
    border-top: 1px solid var(--line-strong);

    ${bp.md} {
      padding: 18px 0 18px 28px;
      border-top: 0;
      border-left: 1px solid var(--line-strong);
    }
  }
  li::before {
    content: "";
    position: absolute;
    top: -6px;
    left: 0;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    background: var(--bg);

    ${bp.md} {
      top: 24px;
      left: -6px;
    }
  }
  li[data-current="true"]::before {
    border-color: var(--accent);
    background: var(--grad);
    box-shadow: 0 0 0 5px var(--accent-soft);
  }
  li[data-current="true"] h3 {
    background: var(--grad);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  time {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(21px, 2vw, 25px);
    line-height: 1.15;
    letter-spacing: -0.015em;
  }
`

export const Ladder = () => (
  <LadderList aria-label={`Roles at ${experience.company}`}>
    {experience.journey.map((j, i) => (
      <li key={j.title} data-current={!!j.current} data-reveal style={{ "--i": i }}>
        <time>{j.short}</time>
        <h3>{j.title}</h3>
      </li>
    ))}
  </LadderList>
)

/* ---------- Headline numbers ---------- */

const StatGrid = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: repeat(${p => p.$n}, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;

  ${bp.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  > div {
    ${cardSurface};
    overflow: hidden;
    padding: clamp(18px, 2.2vw, 28px);
    display: grid;
    gap: 14px;
    align-content: start;
  }
  /* A soft ember in the corner of each tile. */
  > div::after {
    content: "";
    position: absolute;
    top: -60px;
    right: -60px;
    width: 160px;
    height: 160px;
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--glow), transparent);
    opacity: 0.7;
    transition: transform 0.8s var(--ease);
    pointer-events: none;
  }

  > div:hover::after {
    transform: scale(1.5);
  }
  dt {
    order: 2;
    font-size: 14px;
    line-height: 1.5;
    color: var(--text-muted);
  }
  dd {
    margin: 0;
    min-width: 0;
    display: grid;
    gap: 16px;
    justify-items: start;
    font-family: var(--font-display);
    font-size: clamp(42px, 4.6vw, 68px);
    line-height: 0.95;
    letter-spacing: -0.04em;
    white-space: nowrap;
  }
  dd > span:first-child {
    color: var(--text);
  }
  dd small {
    order: -1;
    position: relative;
    z-index: 1;
    padding: 5px 9px;
    border-radius: var(--pill);
    border: 1px solid var(--line);
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.08em;
    line-height: 1;
    text-transform: uppercase;
    color: var(--text-muted);
    -webkit-text-fill-color: currentColor;
  }
`

/** `stats`: [{ value, prefix?, suffix?, unit, label }]. Numeric values count up on first view. */
export const Stats = ({ stats }) => (
  <StatGrid $n={stats.length} data-reveal>
    {stats.map(s => (
      <div key={s.label}>
        <dt>{s.label}</dt>
        <dd>
          <span>
            {s.prefix}
            {typeof s.value === "number" ? <CountUp value={s.value} /> : s.value}
            {s.suffix}
          </span>
          <small>{s.unit}</small>
        </dd>
      </div>
    ))}
  </StatGrid>
)

/* ---------- Integrations hub ---------- */

const HubWrap = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--surface);
  box-shadow: var(--shadow);
  overflow: hidden;

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

const HubStage = styled.div`
  position: relative;
  display: grid;
  place-items: center;
  padding: clamp(12px, 3vw, 32px);
  border-right: 1px solid var(--line);
  background:
    radial-gradient(circle at 50% 50%, var(--glow), transparent 58%),
    radial-gradient(circle at 1px 1px, var(--line) 1px, transparent 0) 0 0 / 20px 20px,
    var(--bg-soft);

  ${bp.md} {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  svg {
    width: 100%;
    max-width: 460px;
    height: auto;
    overflow: visible;
  }
  .ring {
    fill: none;
    stroke: var(--line-strong);
    stroke-dasharray: 2 7;
    transform-box: fill-box;
    transform-origin: center;
    animation: spin 90s linear infinite;
  }
  .spoke {
    stroke: var(--line-strong);
    stroke-width: 1;
    transition: stroke 0.4s var(--ease);
  }
  .pulse {
    stroke: var(--accent);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-dasharray: 4 10;
    opacity: 0;
    transition: opacity 0.4s var(--ease);
  }
  g[data-on="true"] .spoke {
    stroke: var(--accent);
  }
  g[data-on="true"] .pulse {
    opacity: 1;
    animation: flow 1.2s linear infinite;
  }
  .node {
    cursor: var(--cursor-link);
  }
  .node circle {
    fill: var(--surface);
    stroke: var(--line-strong);
    transition:
      fill 0.4s var(--ease),
      stroke 0.4s var(--ease);
  }
  .node text {
    font-family: var(--font-mono);
    font-size: 13px;
    fill: var(--text-muted);
    text-anchor: middle;
    dominant-baseline: central;
    transition: fill 0.4s var(--ease);
  }
  g[data-on="true"] .node circle {
    fill: var(--accent);
    stroke: var(--accent);
  }
  g[data-on="true"] .node text {
    fill: var(--bg);
  }
  .label {
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.04em;
    fill: var(--text-faint);
    text-anchor: middle;
    transition: fill 0.4s var(--ease);
  }
  g[data-on="true"] .label {
    fill: var(--text);
  }
  .core circle {
    fill: var(--text);
  }
  .core .halo {
    fill: none;
    stroke: var(--text);
    opacity: 0.25;
    transform-box: fill-box;
    transform-origin: center;
    animation: breathe 3.6s var(--ease-in-out) infinite alternate;
  }
  .core text {
    font-family: var(--font-display);
    font-size: 34px;
    fill: var(--bg);
    text-anchor: middle;
    dominant-baseline: central;
  }
  .core .cap {
    font-family: var(--font-mono);
    font-size: 8.5px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -28;
    }
  }
  @keyframes breathe {
    from {
      transform: scale(1);
    }
    to {
      transform: scale(1.18);
    }
  }
  &[data-idle="true"] .ring,
  &[data-idle="true"] .pulse,
  &[data-idle="true"] .halo {
    animation-play-state: paused;
  }
  @media (prefers-reduced-motion: reduce) {
    .ring,
    .halo,
    g[data-on="true"] .pulse {
      animation: none;
    }
  }
`

const HubPanel = styled.div`
  padding: clamp(20px, 3vw, 32px);
  display: grid;
  gap: 20px;
  align-content: start;

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips button {
    min-height: 40px;
    padding: 0 14px;
    border-radius: var(--pill);
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text-muted);
    font-size: 13.5px;
    cursor: var(--cursor-link);
    transition:
      color 0.3s var(--ease),
      border-color 0.3s var(--ease),
      background-color 0.3s var(--ease);
  }
  .chips button:hover {
    color: var(--text);
    border-color: var(--line-strong);
  }
  .chips button[aria-pressed="true"] {
    color: var(--bg);
    background: var(--text);
    border-color: var(--text);
  }
  .chips small {
    margin-left: 7px;
    font-family: var(--font-mono);
    font-size: 11px;
    opacity: 0.7;
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(26px, 2.6vw, 34px);
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .about {
    font-size: 15.5px;
    color: var(--text-muted);
    margin-top: 8px;
  }
  ul {
    list-style: none;
    display: grid;
    border-top: 1px solid var(--line);
    min-height: 236px;
    align-content: start;
  }
  ul li {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.6fr);
    gap: 4px 16px;
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
    align-items: baseline;
    animation: item-in 0.5s var(--ease) both;
    animation-delay: calc(var(--i) * 45ms);

    ${bp.sm} {
      grid-template-columns: 1fr;
    }
  }
  ul b {
    font-weight: 600;
    font-size: 15.5px;
  }
  ul span {
    font-size: 14.5px;
    color: var(--text-muted);
  }
  @keyframes item-in {
    from {
      opacity: 0;
      transform: translate3d(0, 8px, 0);
    }
  }
`

const R = 150
const C = 210

export const IntegrationsHub = () => {
  const cats = integrations.categories
  const [active, setActive] = useState(0)
  const [touched, setTouched] = useState(false)
  const [ref, inView] = useInView({ once: false, threshold: 0.25 })
  const reduced = useReducedMotion()
  const auto = inView && !touched && !reduced

  useEffect(() => {
    if (!auto) return undefined
    const id = setTimeout(() => setActive(a => (a + 1) % cats.length), 3400)
    return () => clearTimeout(id)
  }, [auto, active, cats.length])

  const pick = i => {
    setTouched(true)
    setActive(i)
  }
  const cat = cats[active]

  return (
    <HubWrap ref={ref} data-reveal="scale">
      <HubStage data-idle={!inView} aria-hidden="true">
        <svg viewBox="0 0 420 420">
          <circle className="ring" cx={C} cy={C} r={R} />
          <circle className="ring" cx={C} cy={C} r={R * 0.56} style={{ animationDirection: "reverse" }} />
          {cats.map((c, i) => {
            const a = (i / cats.length) * Math.PI * 2 - Math.PI / 2
            const x = C + Math.cos(a) * R
            const y = C + Math.sin(a) * R
            const ly = y + (Math.sin(a) >= -0.2 ? 36 : -30)
            return (
              <g key={c.name} data-on={i === active}>
                <line className="spoke" x1={C} y1={C} x2={x} y2={y} />
                <line className="pulse" x1={C} y1={C} x2={x} y2={y} />
                <g className="node" onClick={() => pick(i)}>
                  <circle cx={x} cy={y} r="20" />
                  <text x={x} y={y}>
                    {c.items.length}
                  </text>
                </g>
                <text className="label" x={x} y={ly}>
                  {c.short || c.name}
                </text>
              </g>
            )
          })}
          <g className="core">
            <circle className="halo" cx={C} cy={C} r="52" />
            <circle cx={C} cy={C} r="46" />
            <text x={C} y={C - 6}>
              {integrationCount}
            </text>
            <text className="cap" x={C} y={C + 20}>
              integrations
            </text>
          </g>
        </svg>
      </HubStage>
      <HubPanel>
        <div className="chips" role="group" aria-label="Integration categories">
          {cats.map((c, i) => (
            <button key={c.name} type="button" aria-pressed={i === active} onClick={() => pick(i)}>
              {c.name}
              <small>{c.items.length}</small>
            </button>
          ))}
        </div>
        <div aria-live={touched ? "polite" : "off"}>
          <h3>{cat.name}</h3>
          <p className="about">{cat.about}</p>
        </div>
        <ul key={cat.name}>
          {cat.items.map((it, i) => (
            <li key={it.name} style={{ "--i": i }}>
              <b>{it.name}</b>
              <span>{it.use}</span>
            </li>
          ))}
        </ul>
      </HubPanel>
    </HubWrap>
  )
}

/* ---------- Integrations ticker ---------- */

const Chip = styled.span`
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 18px;
  border-radius: var(--pill);
  border: 1px solid var(--line);
  background: var(--card), var(--surface);
  font-size: 15px;
  white-space: nowrap;
  transition:
    border-color 0.3s var(--ease),
    transform 0.3s var(--ease);

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--grad);
  }
  &:hover {
    border-color: var(--accent);
    transform: translateY(-2px);
  }
  small {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-faint);
  }
`

const TickerWrap = styled.div`
  display: grid;
  gap: 12px;
  margin: 0 calc(var(--gutter) * -1);
`

export const IntegrationsTicker = () => {
  const all = integrations.categories.flatMap(c => c.items.map(it => ({ ...it, cat: c.short || c.name })))
  const half = Math.ceil(all.length / 2)
  const rows = [all.slice(0, half), all.slice(half)]
  return (
    <TickerWrap aria-label={`${all.length} integrations`} role="group">
      {rows.map((row, r) => (
        <Marquee key={r} speed={56 + r * 10} reverse={r === 1}>
          {row.map(it => (
            <Chip key={it.name}>
              {it.name} <small>{it.cat}</small>
            </Chip>
          ))}
        </Marquee>
      ))}
    </TickerWrap>
  )
}
