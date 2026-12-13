import React from "react"
import styled from "styled-components"
import research from "../content/research.json"
import log from "../content/log.json"
import Seo, { personRef } from "../components/Seo"
import TerrainFigure from "../components/scene/TerrainFigure"
import SafeScoutFigure from "../components/SafeScoutFigure"
import LogList from "../components/LogList"
import { Equation, Note, PubGrid, PublicationCard, Questions, Roadmap, BeyondDrones } from "../components/research"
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
  Tag,
  Tags,
  TextLink,
  bp,
} from "../components/ui"

const Hero = styled(PageHero)`
  h1 {
    max-width: none;
    font-size: clamp(56px, 11vw, 148px);
    letter-spacing: -0.045em;
    line-height: 0.95;
    margin-bottom: 20px;
  }
  .sub {
    font-family: var(--font-display);
    font-size: clamp(24px, 3vw, 40px);
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--text-muted);
    max-width: 26ch;
    margin-bottom: 28px;
    text-wrap: balance;
  }
`

const Meta = styled.dl`
  margin: clamp(32px, 5vw, 56px) 0 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid var(--line);

  ${bp.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  div {
    padding: 18px 16px 0 0;
    display: grid;
    gap: 6px;
    align-content: start;
  }
  dt {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-faint);
  }
  dd {
    margin: 0;
    font-size: 15px;
    line-height: 1.45;
  }
`

const SceneFrame = styled.div`
  position: relative;
  height: clamp(320px, 46vw, 560px);
  margin-top: clamp(40px, 6vw, 72px);
  border-radius: var(--radius);
  border: 1px solid var(--line);
  overflow: hidden;
  background: radial-gradient(90% 80% at 60% 40%, var(--bg-soft), var(--bg));

  figcaption {
    left: 24px;
    right: 24px;
    bottom: 20px;
  }
`

const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

const Stack = styled.div`
  display: grid;
  gap: 18px;
  color: var(--text-muted);
  font-size: 18px;
  line-height: 1.7;

  p:first-child {
    color: var(--text);
  }
`

const Pull = styled.blockquote`
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(30px, 4vw, 54px);
  line-height: 1.12;
  letter-spacing: -0.025em;
  max-width: 16ch;
  position: sticky;
  top: calc(var(--nav-h) + 40px);

  em {
    font-style: normal;
    color: var(--accent-ink);
  }
  ${bp.md} {
    position: static;
  }
`

const Label = styled.h3`
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0 0 20px;
`

const Steps = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  margin-bottom: 28px;
  border-top: 1px solid var(--line-strong);

  ${bp.md} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  ${bp.sm} {
    grid-template-columns: 1fr;
  }

  li {
    padding: 22px 24px 26px 0;
    display: grid;
    gap: 10px;
    align-content: start;
  }
  .n {
    display: flex;
    justify-content: space-between;
    padding-right: 4px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent);
  }
  .n span {
    color: var(--text-faint);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 26px;
    letter-spacing: -0.015em;
    line-height: 1.15;
  }
  p {
    font-size: 15.5px;
    line-height: 1.6;
    color: var(--text-muted);
  }
`

const Rows = styled.ul`
  list-style: none;
  border-top: 1px solid var(--line);

  li {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) minmax(0, 2.6fr);
    gap: 8px 32px;
    padding: 26px 0;
    border-bottom: 1px solid var(--line);
    align-items: baseline;

    ${bp.md} {
      grid-template-columns: 56px minmax(0, 1fr);
    }
  }
  .rq {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 26px;
    letter-spacing: -0.015em;
    line-height: 1.15;
  }
  p {
    color: var(--text-muted);
    font-size: 16.5px;
    line-height: 1.65;
    ${bp.md} {
      grid-column: 1 / -1;
    }
  }
`

const Measures = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 56px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  li {
    padding: 24px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    display: grid;
    gap: 10px;
    align-content: start;
  }
  li:first-child {
    border-color: color-mix(in srgb, var(--accent) 45%, transparent);
    background: linear-gradient(160deg, var(--accent-soft), transparent 60%), var(--surface);
  }
  h3 {
    font-size: 18px;
  }
  p {
    color: var(--text-muted);
    font-size: 15.5px;
  }
`

const Strands = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 32px;
  border-top: 1px solid var(--line);

  ${bp.sm} {
    grid-template-columns: 1fr;
  }

  li {
    padding: 18px 0;
    border-bottom: 1px solid var(--line);
    display: grid;
    gap: 4px;
  }
  h3 {
    font-size: 17px;
  }
  p {
    font-size: 15px;
    color: var(--text-muted);
  }
`

const Refs = styled.ol`
  list-style: none;
  counter-reset: ref;
  display: grid;
  border-top: 1px solid var(--line);
  max-width: 920px;

  li {
    counter-increment: ref;
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    padding: 18px 0;
    border-bottom: 1px solid var(--line);
    font-size: 15.5px;
    line-height: 1.6;
    color: var(--text-muted);
  }
  li::before {
    content: "[" counter(ref) "]";
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
    padding-top: 3px;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 24px;
    color: var(--text);
    border-bottom: 1px solid var(--line-strong);
    overflow-wrap: anywhere;
    transition:
      color 0.3s var(--ease),
      border-color 0.3s var(--ease);
  }
  a:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
`

const Foot = styled.div`
  margin-top: 40px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
`

const ResearchPage = () => {
  const s = research.safescout
  const latest = log.entries.slice(0, 3)

  return (
    <>
      <Hero>
        <Container>
          <Eyebrow>SAINTS CDT · {s.status}</Eyebrow>
          <h1>
            <Words text={s.name} />
          </h1>
          <p className="sub">{s.title}</p>
          <Lede>{s.question}</Lede>
          <Foot>
            <Button to="/log/">
              Follow my progress <Arrow size={14} />
            </Button>
            <Button to="#questions" variant="secondary">
              Research questions <Arrow dir="down" size={14} />
            </Button>
          </Foot>
          <Meta>
            <div>
              <dt>Programme</dt>
              <dd>{s.programme}</dd>
            </div>
            <div>
              <dt>Supervisors</dt>
              <dd>{s.supervisors}</dd>
            </div>
            <div>
              <dt>Evaluation case</dt>
              <dd>Landslides, with flooding as a potential transfer case</dd>
            </div>
            <div>
              <dt>Method</dt>
              <dd>Simulation-first: ROS 2, PX4 and Gazebo</dd>
            </div>
          </Meta>
          <SceneFrame>
            <TerrainFigure
              variant="wide"
              label="Illustrative animation: a drone surveys a terrain map and prioritises uncertain areas where a missed hazard would be most costly."
            />
          </SceneFrame>
          <p style={{ marginTop: 14, fontSize: 13.5, color: "var(--text-faint)" }}>
            Tap or click the terrain to send the drone there. It is an illustration, not data.{" "}
            <TextLink to="/playground/">Try the idea in the playground</TextLink>
          </p>
        </Container>
      </Hero>

      <Section aria-labelledby="aim">
        <Container>
          <Eyebrow id="aim">Aim</Eyebrow>
          <div style={{ margin: "32px 0 clamp(48px, 7vw, 88px)" }}>
            <Equation equation={s.equation} />
          </div>
          <Split>
            <Stack data-reveal>
              {s.aim.map(p => (
                <p key={p}>{p}</p>
              ))}
            </Stack>
            <div data-reveal style={{ "--i": 1 }}>
              <Note>{s.honesty}</Note>
            </div>
          </Split>
        </Container>
      </Section>

      <Section id="questions">
        <Container>
          <SectionHeading eyebrow="Research questions" title="Three questions about trusting what a drone sees">
            {s.topic}
          </SectionHeading>
          <Questions questions={s.questions} />
        </Container>
      </Section>

      <Section>
        <Container>
          <Split>
            <Pull data-reveal>
              The real danger is a <em>confident miss</em>: a slope marked safe that is not.
            </Pull>
            <div>
              <Label as="h2" style={{ lineHeight: 1.3 }}>
                Rationale
              </Label>
              <Stack data-reveal style={{ "--i": 1 }}>
                {s.rationale.map(p => (
                  <p key={p}>{p}</p>
                ))}
              </Stack>
            </div>
          </Split>
        </Container>
      </Section>

      <Section id="approach">
        <Container>
          <SectionHeading eyebrow="Approach" title="Four steps, simulation first">
            {s.approachIntro}
          </SectionHeading>
          <Steps>
            {s.steps.map((st, i) => (
              <li key={st.n} data-reveal style={{ "--i": i }}>
                <div className="n">
                  Step {st.n} <span>{st.rq}</span>
                </div>
                <h3>{st.title}</h3>
                <p>{st.body}</p>
              </li>
            ))}
          </Steps>
          <SafeScoutFigure caption={s.figureCaption} />
        </Container>
      </Section>

      <Section id="evaluation">
        <Container>
          <SectionHeading eyebrow="Data and evaluation" title="Satellite to find it, drone to check it">
            {s.dataIntro}
          </SectionHeading>
          <Rows>
            {s.evaluation.map((e, i) => (
              <li key={e.rq} data-reveal style={{ "--i": i }}>
                <span className="rq">{e.rq}</span>
                <h3>{e.title}</h3>
                <p>{e.body}</p>
              </li>
            ))}
          </Rows>
          <Measures>
            {s.measures.map((m, i) => (
              <li key={m.title} data-reveal style={{ "--i": i }}>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </li>
            ))}
          </Measures>
        </Container>
      </Section>

      <Section>
        <Container>
          <Split>
            <div>
              <SectionHeading eyebrow="Contribution to AI safety" title="What to do after leaving the map" />
              <Stack data-reveal>
                {s.contribution.map(p => (
                  <p key={p}>{p}</p>
                ))}
              </Stack>
            </div>
            <div>
              <SectionHeading eyebrow="Multidisciplinary" title="More than a robotics problem" />
              <Stack data-reveal style={{ marginBottom: 28 }}>
                <p>{s.multidisciplinary.body}</p>
              </Stack>
              <Strands data-reveal>
                {s.multidisciplinary.strands.map(x => (
                  <li key={x.title}>
                    <h3>{x.title}</h3>
                    <p>{x.body}</p>
                  </li>
                ))}
              </Strands>
            </div>
          </Split>
        </Container>
      </Section>

      <Section id="beyond">
        <Container>
          <SectionHeading eyebrow="Impact and reach" title={s.beyond.title}>
            {s.beyond.intro}
          </SectionHeading>
          <BeyondDrones beyond={s.beyond} />
        </Container>
      </Section>

      <Section id="progress">
        <Container>
          <SectionHeading eyebrow="Progress" title="Where the work is now">
            The planned direction, and the latest entries from the research log. Both will change as the work develops.
          </SectionHeading>
          <Roadmap items={s.roadmap} />
          <div style={{ marginTop: 72 }}>
            <Label>Latest from the log</Label>
            <LogList entries={latest} compact />
          </div>
          <Foot>
            <TextLink to="/log/">Follow the full research log</TextLink>
          </Foot>
        </Container>
      </Section>

      <Section id="publications">
        <Container>
          <SectionHeading eyebrow="Peer-reviewed" title="Publications">
            My undergraduate research on deep learning for underwater object detection, with Dr Pengcheng Liu, led to
            two peer-reviewed publications.
          </SectionHeading>
          <PubGrid>
            {research.publications.map((p, i) => (
              <PublicationCard key={p.doi} pub={p} index={i} />
            ))}
          </PubGrid>
        </Container>
      </Section>

      <Section id="references">
        <Container>
          <SectionHeading eyebrow="References" title="Work this builds on" />
          <Refs data-reveal>
            {s.references.map(r => {
              const href = r.doi ? `https://doi.org/${r.doi}` : r.url
              return (
                <li key={href}>
                  <span>
                    {r.text}{" "}
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {r.doi ? `doi:${r.doi}` : r.label} <Arrow dir="upRight" size={12} />
                    </a>
                  </span>
                </li>
              )
            })}
          </Refs>
          <div style={{ marginTop: 56 }}>
            <Label>Interests</Label>
            <Tags data-reveal>
              {research.interests.map(t => (
                <Tag key={t}>{t}</Tag>
              ))}
            </Tags>
          </div>
        </Container>
      </Section>
    </>
  )
}

export default ResearchPage

const site = "https://haribhandari.me"

const scholarly = [
  {
    "@type": "ResearchProject",
    "@id": `${site}/research/#safescout`,
    name: `${research.safescout.name}: ${research.safescout.title}`,
    alternateName: research.safescout.name,
    url: `${site}/research/`,
    description: `${research.safescout.topic} ${research.safescout.honesty}`,
    founder: personRef,
    member: personRef,
    parentOrganization: { "@type": "CollegeOrUniversity", name: "University of York", url: "https://www.york.ac.uk/" },
    keywords: "safe AI, uncertainty estimation, runtime monitoring, UAV inspection, landslide detection, assurance",
  },
  ...research.publications.map(p => ({
    "@type": "ScholarlyArticle",
    "@id": `https://doi.org/${p.doi}`,
    headline: p.title,
    name: p.title,
    abstract: p.summary,
    author: p.authors.map(a => (a === "Hari Bhandari" ? personRef : { "@type": "Person", name: a })),
    datePublished: p.year,
    isPartOf: { "@type": "Periodical", name: p.venue },
    url: `https://doi.org/${p.doi}`,
    sameAs: `https://doi.org/${p.doi}`,
    identifier: { "@type": "PropertyValue", propertyID: "DOI", value: p.doi },
    keywords: p.themes.join(", "),
    inLanguage: "en",
  })),
]

export const Head = () => (
  <Seo
    title="SafeScout: Safe AI research on uncertainty-aware drone inspection"
    label="Research"
    description="SafeScout: Hari Bhandari's PhD research on uncertainty-aware drone inspection after disasters, plus peer-reviewed papers on underwater object detection."
    pathname="/research/"
    jsonLd={scholarly}
  />
)
