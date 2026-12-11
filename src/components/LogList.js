import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { Arrow, bp } from "./ui"
import { formatLogDate } from "./research"
import { useScrollProgress } from "../hooks/motion"

const List = styled.ol`
  --p: 1;
  list-style: none;
  position: relative;
  display: grid;

  /* The rail fills with the accent colour as the reader scrolls through the log. */
  &::before,
  &::after {
    content: "";
    position: absolute;
    left: 5px;
    top: 34px;
    bottom: 34px;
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
    grid-template-columns: 168px minmax(0, 1fr);
    gap: 8px 32px;
    padding: 28px 0 28px 36px;
    border-bottom: 1px solid var(--line);

    ${bp.md} {
      grid-template-columns: 1fr;
    }
  }
  > li:last-child {
    border-bottom: 0;
  }
  > li::before {
    content: "";
    position: absolute;
    z-index: 1;
    left: 0;
    top: 35px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    background: var(--bg);
    transition:
      border-color 0.4s var(--ease),
      background-color 0.4s var(--ease);
  }
  > li:first-child::before {
    border-color: var(--accent);
    background: var(--accent);
    box-shadow: 0 0 0 5px var(--accent-soft);
  }

  .when {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
    padding-top: 4px;

    ${bp.md} {
      flex-direction: row;
      align-items: center;
      gap: 12px;
    }
  }
  time {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--text-muted);
  }
  .tag {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 5px 9px;
    border-radius: var(--pill);
    color: var(--accent-ink);
    background: var(--accent-soft);
  }
  .rq {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-faint);
  }
  .entry {
    display: grid;
    gap: 12px;
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(24px, 2.4vw, 30px);
    line-height: 1.15;
    letter-spacing: -0.015em;
  }
  p {
    color: var(--text-muted);
    max-width: 66ch;
  }
  ul {
    list-style: none;
    display: grid;
    gap: 8px;
    max-width: 66ch;
    font-size: 15.5px;
    color: var(--text-muted);
  }
  ul li {
    position: relative;
    padding-left: 20px;
  }
  ul li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.8em;
    width: 10px;
    height: 1px;
    background: var(--accent);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 20px;
    font-size: 15px;
  }
  .links a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    font-weight: 500;
    border-bottom: 1px solid var(--line-strong);
    overflow-wrap: anywhere;
    transition:
      color 0.3s var(--ease),
      border-color 0.3s var(--ease);
  }
  .links a:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
`

const LogList = ({ entries, compact = false }) => {
  const ref = useScrollProgress({ name: "--p", start: 0.75, end: 0.55 })
  return (
    <List ref={ref}>
      {entries.map((e, i) => (
        <li key={`${e.date}-${e.title}`} id={`entry-${e.date}`} data-reveal style={{ "--i": Math.min(i, 4) }}>
          <div className="when">
            <time dateTime={e.date}>{formatLogDate(e)}</time>
            <span className="tag">{e.tag}</span>
            {e.rq.length > 0 && <span className="rq">{e.rq.join(" · ")}</span>}
          </div>
          <div className="entry">
            <h3>{e.title}</h3>
            <p>{e.body}</p>
            {!compact && e.points.length > 0 && (
              <ul>
                {e.points.map(pt => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
            {!compact && e.links.length > 0 && (
              <div className="links">
                {e.links.map(l =>
                  l.to ? (
                    <Link key={l.to} to={l.to}>
                      {l.label} <Arrow size={13} />
                    </Link>
                  ) : (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label} <Arrow dir="upRight" size={13} />
                    </a>
                  ),
                )}
              </div>
            )}
          </div>
        </li>
      ))}
    </List>
  )
}

export default LogList
