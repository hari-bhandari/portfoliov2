import React from "react"
import styled from "styled-components"
import { Arrow, Tag, Tags, bp, cardSurface } from "./ui"
import { useTilt } from "../hooks/motion"

/* ---------- Publications ---------- */

const PubCard = styled.article`
  --rx: 0deg;
  --ry: 0deg;
  ${cardSurface};
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(24px, 3vw, 36px);
  transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry));

  /* A light that follows the pointer. */
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(480px circle at var(--mx, 50%) var(--my, 0%), var(--glow), transparent 55%);
    opacity: 0;
    transition: opacity 0.5s var(--ease);
  }
  &:hover::after {
    opacity: 0.6;
  }
  > * {
    position: relative;
    z-index: 1;
  }

  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(22px, 2.2vw, 27px);
    line-height: 1.2;
    letter-spacing: -0.015em;
  }

  .authors {
    font-size: 15px;
    color: var(--text-muted);
  }
  .authors b {
    color: var(--text);
    font-weight: 500;
  }
  .summary {
    color: var(--text-muted);
    font-size: 16px;
  }
  .links {
    margin-top: auto;
    padding-top: 8px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px 20px;
    font-size: 15px;
  }
  .links a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
    border-bottom: 1px solid var(--line-strong);
    padding-bottom: 1px;
    transition:
      color 0.3s var(--ease),
      border-color 0.3s var(--ease);
  }
  .links a:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
`

const Venue = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--text-faint);

  align-items: center;

  span:first-child {
    padding: 5px 10px;
    border-radius: var(--pill);
    color: var(--accent-ink);
    background: var(--accent-soft);
    border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  }
`

export const PublicationCard = ({ pub, showSummary = true, index = 0 }) => {
  const tilt = useTilt(1.5)
  return (
    <div data-reveal style={{ "--i": index, height: "100%" }}>
      <PubCard ref={tilt}>
        <Venue>
          <span>{pub.type}</span>
          <span>{pub.year}</span>
        </Venue>
        <h3>{pub.title}</h3>
        <p className="authors">
          {pub.authors.map((a, i) => (
            <React.Fragment key={a}>
              {i > 0 && " and "}
              {a === "Hari Bhandari" ? <b>{a}</b> : a}
            </React.Fragment>
          ))}
          <br />
          <em>{pub.venue}</em>
          {pub.detail ? `, ${pub.detail}` : ""}
        </p>
        {showSummary && <p className="summary">{pub.summary}</p>}
        {showSummary && (
          <Tags>
            {pub.themes.map(t => (
              <Tag key={t}>{t}</Tag>
            ))}
          </Tags>
        )}
        <div className="links">
          <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer">
            DOI {pub.doi} <Arrow dir="upRight" size={13} />
          </a>
          {pub.pdf && (
            <a href={pub.pdf} target="_blank" rel="noopener noreferrer">
              Author copy (PDF) <Arrow dir="upRight" size={13} />
            </a>
          )}
        </div>
      </PubCard>
    </div>
  )
}

export const PubGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

/* ---------- Inspection loop ---------- */

const Loop = styled.ol`
  list-style: none;
  counter-reset: step;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);

  ${bp.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  ${bp.sm} {
    grid-template-columns: 1fr;
  }

  li {
    counter-increment: step;
    position: relative;
    padding: 24px 22px 26px;
    border-right: 1px solid var(--line);
    display: grid;
    gap: 6px;
    align-content: start;
  }
  li:last-child {
    border-right: 0;
  }
  ${bp.md} {
    li:nth-child(2) {
      border-right: 0;
    }
    li:nth-child(-n + 2) {
      border-bottom: 1px solid var(--line);
    }
  }
  ${bp.sm} {
    li {
      border-right: 0;
      border-bottom: 1px solid var(--line);
    }
    li:last-child {
      border-bottom: 0;
    }
  }

  li::before {
    content: "0" counter(step);
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
    margin-bottom: 18px;
  }
  li[data-key="true"]::before {
    color: var(--accent);
  }
  li::after {
    content: "";
    position: absolute;
    top: 30px;
    right: 22px;
    width: 28px;
    height: 1px;
    background: var(--line-strong);
  }
  li:last-child::after {
    content: "↺";
    width: auto;
    height: auto;
    top: 20px;
    background: none;
    color: var(--text-faint);
    font-size: 15px;
  }

  h3 {
    font-size: 17px;
  }
  p {
    font-size: 15px;
    color: var(--text-muted);
  }
`

export const InspectionLoop = ({ steps }) => (
  <Loop aria-label="SafeScout decision loop" data-reveal>
    {steps.map((s, i) => (
      <li key={s.title} data-key={i === 2 || i === 3}>
        <h3>{s.title}</h3>
        <p>{s.body}</p>
      </li>
    ))}
  </Loop>
)

/* ---------- Roadmap ---------- */

const RoadmapList = styled.ol`
  list-style: none;
  display: grid;
  gap: 0;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    left: 7px;
    top: 10px;
    bottom: 10px;
    width: 1px;
    background: linear-gradient(var(--accent), var(--line) 22%);
  }

  li {
    position: relative;
    display: grid;
    grid-template-columns: 220px 1fr auto;
    gap: 8px 32px;
    padding: 20px 0 20px 40px;
    border-bottom: 1px solid var(--line);
    align-items: baseline;

    ${bp.md} {
      grid-template-columns: 1fr auto;
    }
  }
  li:last-child {
    border-bottom: 0;
  }
  li::before {
    content: "";
    position: absolute;
    left: 2px;
    top: 27px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    background: var(--bg);
  }
  li[data-state="now"]::before {
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 0 0 5px var(--accent-soft);
  }
  h3 {
    font-size: 17px;
  }
  p {
    color: var(--text-muted);
    font-size: 16px;
    ${bp.md} {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
  span {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  li[data-state="now"] span {
    color: var(--accent);
  }
`

export const Roadmap = ({ items }) => (
  <RoadmapList>
    {items.map((r, i) => (
      <li key={r.phase} data-state={r.state} data-reveal style={{ "--i": i }}>
        <h3>{r.phase}</h3>
        <p>{r.body}</p>
        <span>{r.state === "now" ? "Now" : "Planned"}</span>
      </li>
    ))}
  </RoadmapList>
)

export const Note = styled.aside`
  display: flex;
  gap: 14px;
  padding: 18px 20px;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--line-strong);
  color: var(--text-muted);
  font-size: 15px;
  line-height: 1.55;

  &::before {
    content: "i";
    flex: none;
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-faint);
    margin-top: 1px;
  }
`

/* ---------- Risk equation ---------- */

const EquationWrap = styled.div`
  display: grid;
  gap: 20px;

  .eq {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.12em 0.32em;
    font-family: var(--font-display);
    font-size: clamp(26px, 3.6vw, 46px);
    font-weight: 500;
    line-height: 1.05;
    letter-spacing: -0.03em;
  }
  .eq .op {
    display: inline-block;
    color: var(--text-faint);
    font-style: normal;
  }
  .eq .term {
    display: inline-block;
    position: relative;
  }
  .eq .term button {
    font: inherit;
    font-style: italic;
    letter-spacing: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: help;
    transition: color 0.25s var(--ease);
  }
  .eq .term.left button {
    font-style: normal;
  }
  .eq .term:hover button,
  .eq .term:focus-within button {
    color: var(--accent-ink);
  }
  .eq .term::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0.02em;
    height: 3px;
    background: var(--grad);
    transform-origin: left;
    transform: scaleX(0);
    transition: transform 0.9s var(--ease) calc(0.5s + var(--i, 0) * 0.18s);
    pointer-events: none;
  }
  &.is-visible .eq .term::after,
  html:not(.js-reveal) & .eq .term::after {
    transform: scaleX(1);
  }

  /* Each term explains itself on hover, focus or tap. The card never takes the pointer. */
  .eq .pop {
    position: absolute;
    z-index: 5;
    left: 0;
    bottom: calc(100% + 14px);
    width: max-content;
    max-width: min(300px, 70vw);
    display: grid;
    gap: 4px;
    padding: 14px 16px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--line-strong);
    box-shadow: var(--shadow-lift);
    font-family: var(--font-sans);
    font-size: 14.5px;
    font-style: normal;
    font-weight: 400;
    line-height: 1.45;
    letter-spacing: 0;
    text-align: left;
    color: var(--text-muted);
    pointer-events: none;
    opacity: 0;
    visibility: hidden;
    transform: translate3d(0, 8px, 0) scale(0.97);
    transform-origin: 24px 100%;
    filter: blur(4px);
    transition:
      opacity 0.18s var(--ease),
      transform 0.18s var(--ease),
      filter 0.18s var(--ease),
      visibility 0s 0.18s;
  }
  .eq .term.end .pop {
    left: auto;
    right: 0;
    transform-origin: calc(100% - 24px) 100%;
  }
  .eq .pop b {
    font-weight: 600;
    font-size: 15.5px;
    color: var(--text);
  }
  .eq .term:hover .pop,
  .eq .term:focus-within .pop {
    opacity: 1;
    visibility: visible;
    transform: none;
    filter: none;
    transition:
      opacity 0.32s var(--ease) 0.08s,
      transform 0.42s var(--ease) 0.08s,
      filter 0.32s var(--ease) 0.08s,
      visibility 0s 0.08s;
  }

  > p {
    max-width: 58ch;
    color: var(--text-muted);
    font-size: clamp(17px, 1.5vw, 19px);
  }
`

const Term = ({ label, note, index, className }) => {
  const id = `eq-term-${index}`
  return (
    <span className={`term ${className || ""}`} style={{ "--i": index }}>
      <button type="button" aria-describedby={note ? id : undefined}>
        {label}
      </button>
      {note && (
        <span className="pop" role="tooltip" id={id}>
          <b>{label}</b>
          <span>{note}</span>
        </span>
      )}
    </span>
  )
}

export const Equation = ({ equation }) => {
  const notes = equation.notes || {}
  return (
    <EquationWrap data-reveal>
      <div className="eq">
        <span className="visually-hidden">
          {equation.left} equals {equation.terms.join(" times ")}.
        </span>
        <Term label={equation.left} note={notes[equation.left]} index={0} className="left" />
        <span className="op" aria-hidden="true">
          =
        </span>
        {equation.terms.map((t, i) => (
          <React.Fragment key={t}>
            {i > 0 && (
              <span className="op" aria-hidden="true">
                ×
              </span>
            )}
            <Term label={t} note={notes[t]} index={i + 1} className={i === equation.terms.length - 1 ? "end" : ""} />
          </React.Fragment>
        ))}
      </div>
      <p>{equation.caption}</p>
    </EquationWrap>
  )
}

/* ---------- Research questions ---------- */

const QGrid = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

const QCard = styled.article`
  --rx: 0deg;
  --ry: 0deg;
  ${cardSurface};
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(24px, 2.6vw, 32px);
  transform: perspective(1200px) rotateX(var(--rx)) rotateY(var(--ry));

  > * {
    position: relative;
    z-index: 1;
  }
  /* The question number, oversized and faint, behind the card. */
  .ghost {
    position: absolute;
    z-index: 0;
    right: 14px;
    bottom: -0.2em;
    font-family: var(--font-display);
    font-style: italic;
    font-size: 150px;
    line-height: 1;
    letter-spacing: -0.05em;
    color: transparent;
    -webkit-text-stroke: 1px var(--line-strong);
    display: none;
    opacity: 0.55;
    pointer-events: none;
    transition:
      transform 0.8s var(--ease),
      opacity 0.5s var(--ease);
  }
  &:hover .ghost {
    transform: translate3d(-6px, -6px, 0);
    opacity: 0.9;
  }
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), var(--glow), transparent 55%);
    opacity: 0;
    transition: opacity 0.5s var(--ease);
  }
  &:hover::after {
    opacity: 0.55;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.06em;
    color: var(--text-faint);
  }
  .id {
    padding: 5px 10px;
    border-radius: var(--pill);
    color: var(--accent-ink);
    background: var(--accent-soft);
    border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  }
  .state {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-transform: uppercase;
  }
  .state::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--text-faint);
  }
  .state[data-state="now"] {
    color: var(--accent);
  }
  .state[data-state="now"]::before {
    background: var(--accent);
    box-shadow: 0 0 0 4px var(--accent-soft);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(25px, 2.4vw, 30px);
    line-height: 1.12;
    letter-spacing: -0.015em;
  }
  .short {
    color: var(--text);
    font-size: 17px;
  }
  .body {
    color: var(--text-muted);
    font-size: 15.5px;
    line-height: 1.6;
  }
  ul {
    margin-top: auto;
    padding-top: 6px;
  }
`

const QuestionCard = ({ q, index, full }) => {
  const tilt = useTilt(1.5)
  return (
    <li data-reveal style={{ "--i": index }}>
      <QCard ref={tilt}>
        <span className="ghost" aria-hidden="true">
          {index + 1}
        </span>
        <div className="head">
          <span className="id">{q.id}</span>
          <span className="state" data-state={q.state}>
            {q.state === "now" ? "Current focus" : "Planned"}
          </span>
        </div>
        <h3>{q.title}</h3>
        <p className="short">{q.short}</p>
        {full && <p className="body">{q.body}</p>}
        <Tags>
          {q.themes.map(t => (
            <Tag key={t}>{t}</Tag>
          ))}
        </Tags>
      </QCard>
    </li>
  )
}

export const Questions = ({ questions, full = true }) => (
  <QGrid aria-label="Research questions">
    {questions.map((q, i) => (
      <QuestionCard key={q.id} q={q} index={i} full={full} />
    ))}
  </QGrid>
)

/* ---------- Beyond drones ---------- */

/* Where the same decision shows up outside drones. */
const Beyond = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  .impact {
    display: grid;
    gap: 20px;
  }
  .impact p {
    font-family: var(--font-display);
    font-size: clamp(22px, 2.2vw, 29px);
    line-height: 1.3;
    letter-spacing: -0.012em;
    color: var(--text);
  }
  .impact p + p {
    color: var(--text-muted);
  }
  ol {
    list-style: none;
    counter-reset: field;
    display: grid;
    border-top: 1px solid var(--text);
  }
  li {
    counter-increment: field;
    display: grid;
    grid-template-columns: 3em minmax(0, 1fr);
    gap: 4px 12px;
    padding: 18px 0;
    border-bottom: 1px solid var(--line-strong);
    transition: padding-left 0.4s var(--ease);
  }
  li:hover {
    padding-left: 10px;
  }
  li::before {
    content: "0" counter(field);
    grid-row: span 2;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent-ink);
    padding-top: 4px;
  }
  h3 {
    font-size: 18px;
  }
  li p {
    color: var(--text-muted);
    font-size: 15.5px;
  }
`

export const BeyondDrones = ({ beyond }) => (
  <Beyond>
    <div className="impact" data-reveal>
      {beyond.impact.map(p => (
        <p key={p}>{p}</p>
      ))}
    </div>
    <ol data-reveal style={{ "--i": 1 }}>
      {beyond.fields.map(f => (
        <li key={f.title}>
          <h3>{f.title}</h3>
          <p>{f.body}</p>
        </li>
      ))}
    </ol>
  </Beyond>
)

/* ---------- Log entries ---------- */

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
export const formatLogDate = e => {
  if (e.display) return e.display
  const [y, m, d] = e.date.split("-").map(Number)
  return `${d} ${months[m - 1]} ${y}`
}
