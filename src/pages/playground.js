import React from "react"
import styled from "styled-components"
import research from "../content/research.json"
import Seo, { personRef } from "../components/Seo"
import Playground from "../components/Playground"
import { Equation } from "../components/research"
import { Words } from "../components/motion"
import { Container, Eyebrow, Lede, PageHero, Section, SectionHeading, TextLink, bp } from "../components/ui"

const Notes = styled.ol`
  list-style: none;
  counter-reset: note;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--text);

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  li {
    counter-increment: note;
    padding: 24px 24px 24px 0;
    display: grid;
    gap: 8px;
    align-content: start;
    border-bottom: 1px solid var(--line-strong);
  }
  li::before {
    content: "0" counter(note);
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent-ink);
  }
  h3 {
    font-size: 18px;
  }
  p {
    color: var(--text-muted);
    font-size: 16px;
  }
`

const notes = [
  {
    title: "Uncertainty is not the whole story",
    body: "Flying to wherever the detector is least sure sounds sensible, but an uncertain square in empty hillside matters less than a fairly confident one above a village.",
  },
  {
    title: "Consequence changes the route",
    body: "Switch to the risk lens and the map reorganises itself around the villages and the road. That is the map the planner flies on.",
  },
  {
    title: "The battery is the real constraint",
    body: "Every second look costs flight time, and far squares cost more. A good plan removes the most risk per unit of battery, not the most risk per square.",
  },
]

const PlaygroundPage = () => (
  <>
    <PageHero>
      <Container>
        <Eyebrow>Playground · SafeScout in miniature</Eyebrow>
        <h1>
          <Words text="Fly the mission" /> <em>yourself.</em>
        </h1>
        <Lede>
          The detector has called every square clear, and some of those calls are wrong. You have one battery. Choose
          where a second look is worth it, then see how a risk-aware planner would have flown the same map.
        </Lede>
      </Container>
    </PageHero>

    <Section>
      <Container>
        <div data-reveal>
          <Playground />
        </div>
      </Container>
    </Section>

    <Section>
      <Container>
        <SectionHeading eyebrow="What it shows" title="Three things to notice" />
        <Notes data-reveal>
          {notes.map(n => (
            <li key={n.title}>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
            </li>
          ))}
        </Notes>
      </Container>
    </Section>

    <Section>
      <Container>
        <Equation equation={research.safescout.equation} />
        <div style={{ marginTop: 40 }}>
          <TextLink to="/research/">The research behind it</TextLink>
        </div>
      </Container>
    </Section>
  </>
)

export default PlaygroundPage

const app = [
  {
    "@type": ["LearningResource", "CreativeWork"],
    "@id": "https://haribhandari.me/playground/#playground",
    name: "SafeScout playground",
    url: "https://haribhandari.me/playground/",
    mainEntityOfPage: "https://haribhandari.me/playground/",
    description:
      "An interactive toy model of risk-aware drone inspection. With one battery, choose which map squares deserve a second look, then compare your route with a risk-aware planner. The numbers are invented; nothing here is a research result.",
    learningResourceType: "Interactive simulation",
    isAccessibleForFree: true,
    author: personRef,
    creator: personRef,
  },
]

export const Head = () => (
  <Seo
    title="SafeScout playground: a risk-aware drone inspection game"
    label="Playground"
    description="A playable toy version of Hari Bhandari's SafeScout research: with one drone battery, choose where a second look is worth it."
    pathname="/playground/"
    jsonLd={app}
  />
)
