import React, { useState } from "react"
import styled from "styled-components"
import log from "../content/log.json"
import research from "../content/research.json"
import profile from "../content/profile.json"
import Seo, { personRef } from "../components/Seo"
import LogList from "../components/LogList"
import { formatLogDate } from "../components/research"
import { Words } from "../components/motion"
import {
  Arrow,
  Button,
  Container,
  Eyebrow,
  Lede,
  PageHero,
  Section,
  SectionHeading,
  TextLink,
  bp,
} from "../components/ui"

const Hero = styled(PageHero)`
  h1 {
    max-width: 14ch;
  }
  .actions {
    margin-top: 32px;
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
`

const Pulse = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--text-muted);

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--live);
    box-shadow: 0 0 0 0 var(--live);
    animation: pulse 2.4s var(--ease) infinite;
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 color-mix(in srgb, var(--live) 60%, transparent);
    }
    100% {
      box-shadow: 0 0 0 10px transparent;
    }
  }
`

const Tracker = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  li {
    padding: 24px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    display: grid;
    gap: 14px;
    align-content: start;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
  }
  .top b {
    font-weight: 500;
    color: var(--accent);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 26px;
    line-height: 1.15;
    letter-spacing: -0.015em;
  }
  .stages {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
  }
  .stages i {
    height: 4px;
    border-radius: 2px;
    background: var(--line-strong);
    transform-origin: left;
  }
  .stages i[data-on="true"] {
    background: var(--accent);
  }
  .legend {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-faint);
  }
  .legend span[data-on="true"] {
    color: var(--text);
  }
  p {
    font-size: 15px;
    color: var(--text-muted);
  }
`

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;

  button {
    min-height: 44px;
    padding: 0 18px;
    border-radius: var(--pill);
    border: 1px solid var(--line);
    background: transparent;
    color: var(--text-muted);
    font-size: 14px;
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
  button[aria-pressed="true"] {
    color: var(--bg);
    background: var(--text);
    border-color: var(--text);
  }
  button small {
    margin-left: 8px;
    font-family: var(--font-mono);
    font-size: 11px;
    opacity: 0.7;
  }
`

const STAGES = ["Framing", "Building", "Evaluating", "Writing up"]
// Where each research question stands. Update alongside the log entries.
const stageOf = { RQ1: 1, RQ2: 0, RQ3: 0 }
const noteOf = {
  RQ1: "Dataset audited and a leakage-safe, region-held-out split built. Baseline pipeline written; no model results yet.",
  RQ2: "Framed in the project outline. Depends on calibrated uncertainty from RQ1.",
  RQ3: "Framed in the project outline. A suitable multi-view dataset is to be identified or collected in year 1.",
}

const LogPage = () => {
  const [tag, setTag] = useState("All")
  const tags = ["All", ...log.tags.filter(t => log.entries.some(e => e.tag === t))]
  const entries = tag === "All" ? log.entries : log.entries.filter(e => e.tag === tag)

  return (
    <>
      <Hero>
        <Container>
          <Eyebrow>Research log</Eyebrow>
          <h1>
            <Words text="Follow my progress" />
          </h1>
          <Lede>{log.intro}</Lede>
          <Pulse>
            Last updated {formatLogDate({ date: log.updated })} · {log.entries.length} entries
          </Pulse>
          <div className="actions">
            <Button to="/log.xml" variant="secondary">
              Subscribe by RSS <Arrow dir="upRight" size={14} />
            </Button>
            <Button to={profile.links.github} variant="secondary">
              GitHub <Arrow dir="upRight" size={14} />
            </Button>
          </div>
        </Container>
      </Hero>

      <Section>
        <Container>
          <SectionHeading eyebrow="Status" title="Three questions, tracked in the open">
            Each research question moves through four stages. Nothing is marked further along than the log can show.
          </SectionHeading>
          <Tracker>
            {research.safescout.questions.map((q, i) => {
              const at = stageOf[q.id]
              return (
                <li key={q.id} data-reveal style={{ "--i": i }}>
                  <div className="top">
                    <b>{q.id}</b>
                    <span>
                      Stage {at + 1} of {STAGES.length}
                    </span>
                  </div>
                  <h3>{q.title}</h3>
                  <div>
                    <div className="stages" aria-hidden="true">
                      {STAGES.map((st, n) => (
                        <i key={st} data-on={n <= at} />
                      ))}
                    </div>
                    <div className="legend" style={{ marginTop: 8 }}>
                      {STAGES.map((st, n) => (
                        <span key={st} data-on={n === at}>
                          {n === at || n === 0 || n === STAGES.length - 1 ? st : ""}
                        </span>
                      ))}
                    </div>
                    <span className="visually-hidden">Current stage: {STAGES[at]}</span>
                  </div>
                  <p>{noteOf[q.id]}</p>
                </li>
              )
            })}
          </Tracker>
          <div style={{ marginTop: 32 }}>
            <TextLink to="/research/#questions">Read the research questions in full</TextLink>
          </div>
        </Container>
      </Section>

      <Section id="entries">
        <Container>
          <SectionHeading eyebrow="Entries" title="The log" />
          <Filters role="group" aria-label="Filter entries by type">
            {tags.map(t => (
              <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>
                {t}
                <small>{t === "All" ? log.entries.length : log.entries.filter(e => e.tag === t).length}</small>
              </button>
            ))}
          </Filters>
          <div aria-live="polite">
            <LogList key={tag} entries={entries} />
          </div>
        </Container>
      </Section>
    </>
  )
}

export default LogPage

const site = "https://haribhandari.me"

const blog = [
  {
    "@type": "Blog",
    "@id": `${site}/log/#blog`,
    url: `${site}/log/`,
    name: "Hari Bhandari: research log",
    description: log.intro,
    inLanguage: "en-GB",
    author: personRef,
    publisher: personRef,
    blogPost: log.entries.map(e => ({
      "@type": "BlogPosting",
      "@id": `${site}/log/#entry-${e.date}`,
      headline: e.title,
      articleBody: [e.body, ...e.points.map(p => `${p}.`)].join(" "),
      datePublished: e.date,
      dateModified: e.date,
      articleSection: e.tag,
      author: personRef,
      url: `${site}/log/#entry-${e.date}`,
      mainEntityOfPage: `${site}/log/#entry-${e.date}`,
      image: `${site}/og.png`,
    })),
  },
]

export const Head = () => (
  <Seo
    title="Research log"
    description="Follow Hari Bhandari's PhD progress on SafeScout: dated, honest entries on what has been read, built and tested."
    pathname="/log/"
    type="CollectionPage"
    jsonLd={blog}
  />
)
