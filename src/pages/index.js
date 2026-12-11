import React from "react"
import styled, { keyframes } from "styled-components"
import { StaticImage } from "gatsby-plugin-image"
import profile from "../content/profile.json"
import projects from "../content/projects.json"
import research from "../content/research.json"
import Seo, { personJsonLd } from "../components/Seo"
import TerrainFigure from "../components/scene/TerrainFigure"
import ProjectCard from "../components/ProjectCard"
import experience from "../content/experience.json"
import log from "../content/log.json"
import { Equation, PubGrid, PublicationCard, Questions } from "../components/research"
import SafeScoutFigure from "../components/SafeScoutFigure"
import LogList from "../components/LogList"
import { IntegrationsTicker, Ladder, Stats, integrationCount } from "../components/dashing"
import { Words } from "../components/motion"
import { Arrow, Button, Container, Eyebrow, Section, SectionHeading, TextLink, bp } from "../components/ui"

const rise = keyframes`
  from { opacity: 0.01; transform: translate3d(0, 14px, 0); }
  to { opacity: 1; transform: none; }
`

const drift = keyframes`
  from { transform: translate3d(-4%, -2%, 0) scale(1); }
  to { transform: translate3d(5%, 4%, 0) scale(1.12); }
`

const Hero = styled.section`
  position: relative;

  /* A slow, warm glow behind the terrain: atmosphere, not decoration to read. */
  &::before {
    content: "";
    position: absolute;
    z-index: 0;
    top: -20%;
    right: -10%;
    width: min(70vw, 900px);
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(closest-side, var(--glow), transparent);
    filter: blur(20px);
    animation: ${drift} 16s var(--ease-in-out) infinite alternate;
    pointer-events: none;
  }
  min-height: min(100svh, 940px);
  display: flex;
  align-items: center;
  padding: calc(var(--nav-h) + 48px) 0 72px;
  overflow: hidden;

  ${bp.md} {
    min-height: 0;
    display: block;
    padding-bottom: 32px;
  }
`

const HeroCopy = styled.div`
  position: relative;
  z-index: 2;
  max-width: 980px;
  display: grid;
  gap: 28px;

  > *:not(h1) {
    animation: ${rise} 0.9s var(--ease) both;
  }
  > *:nth-child(3) {
    animation-delay: 0.55s;
  }
  > *:nth-child(4) {
    animation-delay: 0.68s;
  }

  h1 {
    font-size: clamp(46px, 6.4vw, 92px);
    line-height: 1;
    letter-spacing: -0.035em;
  }
  h1 > span {
    display: block;
  }
  ${bp.lg} {
    h1 > span,
    h1 > em {
      white-space: nowrap;
    }
  }
  h1 > em {
    display: block;
    font-style: italic;
    color: var(--text-muted);
  }
  .intro {
    font-size: clamp(17px, 1.5vw, 20px);
    line-height: 1.6;
    color: var(--text-muted);
    max-width: 54ch;
  }
`

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`

const Stage = styled.div`
  position: absolute;
  z-index: 1;
  top: 14%;
  bottom: 0;
  right: -6vw;
  width: min(70vw, 1120px);
  /* Fade out under the copy and towards the next section. */
  -webkit-mask-image: linear-gradient(90deg, transparent 8%, #000 52%), linear-gradient(0deg, transparent 0%, #000 14%);
  -webkit-mask-composite: source-in;
  mask-image: linear-gradient(90deg, transparent 8%, #000 52%), linear-gradient(0deg, transparent 0%, #000 14%);
  mask-composite: intersect;

  figcaption {
    left: 50%;
    right: 6vw;
    bottom: 15%;
  }

  ${bp.md} {
    position: relative;
    right: auto;
    width: auto;
    height: clamp(300px, 78vw, 460px);
    margin: 12px calc(var(--gutter) * -1) 0;
    -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 85%, transparent 100%);
    -webkit-mask-composite: source-over;
    mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 85%, transparent 100%);
    mask-composite: add;

    figcaption {
      left: var(--gutter);
      right: var(--gutter);
      bottom: 8px;
    }
  }
`

const Now = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  padding-top: 8px;
  font-size: 14px;
  color: var(--text-muted);

  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  li::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--live);
  }
`

const WorkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  > :first-child {
    grid-column: 1 / -1;
  }

  ${bp.md} {
    grid-template-columns: 1fr;
  }
`

const SectionFoot = styled.div`
  margin-top: 40px;
  display: flex;
  justify-content: flex-end;
`

const Spotlight = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 72px);
  align-items: end;
  margin-bottom: 40px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  blockquote {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(24px, 2.5vw, 32px);
    line-height: 1.3;
    letter-spacing: -0.01em;
    padding-left: 24px;
    border-left: 2px solid var(--accent);
  }
  blockquote footer {
    margin-top: 16px;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.04em;
    color: var(--text-faint);
  }
`

const SubHead = styled.h3`
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 72px 0 24px;
`

const AboutGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: center;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  .photo {
    border-radius: var(--radius);
    overflow: hidden;
    border: 1px solid var(--line);
    aspect-ratio: 4 / 5;
  }
  .photo img {
    transition: transform 1.6s var(--ease) !important;
  }
  .photo:hover img {
    transform: scale(1.03);
  }
  .copy {
    display: grid;
    gap: 22px;
  }
  .copy h2 {
    font-size: clamp(34px, 4.4vw, 54px);
  }
  .copy p {
    color: var(--text-muted);
    font-size: 18px;
    line-height: 1.7;
  }
  .copy p:first-of-type {
    color: var(--text);
  }
`

const Cta = styled.div`
  display: grid;
  gap: 32px;
  justify-items: start;

  h2 {
    font-size: clamp(44px, 6.4vw, 84px);
    max-width: 20ch;
    letter-spacing: -0.035em;
  }
  h2 em {
    font-style: italic;
    color: var(--text-muted);
  }
  p {
    font-size: 19px;
    color: var(--text-muted);
    max-width: 52ch;
  }
`

const Scroll = styled.a`
  position: absolute;
  z-index: 3;
  left: max(var(--gutter), calc((100vw - var(--max)) / 2));
  bottom: 28px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-faint);
  animation: ${rise} 0.9s var(--ease) 1.1s both;

  i {
    position: relative;
    width: 1px;
    height: 34px;
    background: var(--line-strong);
    overflow: hidden;
  }
  i::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--accent);
    animation: drop 2.2s var(--ease-in-out) infinite;
  }
  @keyframes drop {
    from {
      transform: translateY(-100%);
    }
    to {
      transform: translateY(100%);
    }
  }
  &:hover {
    color: var(--text);
  }
  ${bp.md} {
    display: none;
  }
`

const Chapter = styled.div`
  display: flex;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 28px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-faint);

  b {
    font-weight: 500;
    color: var(--accent);
  }
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: var(--line);
  }
`

const Roots = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: end;
  margin-bottom: clamp(40px, 6vw, 64px);

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  h2 {
    font-size: clamp(36px, 5vw, 60px);
    margin-top: 18px;
  }
  p {
    color: var(--text-muted);
    font-size: clamp(17px, 1.5vw, 19px);
    line-height: 1.65;
  }
  p + p {
    margin-top: 14px;
  }
`

const Block = styled.div`
  margin-top: clamp(48px, 7vw, 88px);
`

const IndexPage = () => {
  const [lead, ...rest] = projects.featured
  const { safescout, publications } = research
  const stats = [
    {
      value: publications.length,
      unit: "papers",
      label: "Peer-reviewed publications on deep learning for underwater object detection",
    },
    { value: 80, suffix: "%", unit: "First", label: "BEng Computer Science, First Class Honours, University of York" },
    {
      value: 4,
      suffix: "+",
      unit: "years",
      label: "Building production software alongside my studies, from intern to senior engineer",
    },
    {
      value: integrationCount,
      unit: "integrations",
      label: "External services integrated into production software at Dashing",
    },
  ]

  return (
    <>
      <Hero aria-labelledby="hero-title">
        <Container>
          <HeroCopy>
            <Eyebrow>{profile.eyebrow}</Eyebrow>
            <h1 id="hero-title">
              <span>
                <Words text={profile.headline[0]} delay={120} />
              </span>
              <em>
                <Words text={profile.headline[1]} delay={120} offset={3} />
              </em>
            </h1>
            <p className="intro">{profile.intro}</p>
            <div>
              <Actions>
                <Button to="/research/">
                  Read the research <Arrow size={14} />
                </Button>
                <Button to="/log/" variant="secondary">
                  Follow my progress <Arrow size={14} />
                </Button>
              </Actions>
              <Now aria-label="Currently">
                <li>PhD researcher, University of York</li>
                <li>Senior Software Engineer, Dashing Distribution Software</li>
              </Now>
            </div>
          </HeroCopy>
        </Container>
        <Stage>
          <TerrainFigure label="An illustrative animation of a drone surveying a terrain map and choosing to inspect uncertain, high-risk areas first." />
        </Stage>
        <Scroll href="#research" aria-label="Scroll to research">
          <i aria-hidden="true" /> Scroll
        </Scroll>
      </Hero>

      <Container>
        <Stats stats={stats} />
      </Container>

      <Section id="research">
        <Container>
          <Chapter>
            <b>01</b> Research
          </Chapter>
          <Spotlight>
            <SectionHeading
              eyebrow={`${safescout.name} · ${safescout.status}`}
              title="Teaching a drone to know when it does not know"
            >
              {safescout.title}. My PhD asks how a drone surveying a landslide can tell when its own perception is
              unreliable, and what it should do next.
            </SectionHeading>
            <blockquote data-reveal>
              {safescout.question}
              <footer>The aim, in one question</footer>
            </blockquote>
          </Spotlight>
          <Equation equation={safescout.equation} />
          <Block>
            <Questions questions={safescout.questions} full={false} />
          </Block>
          <Block>
            <SafeScoutFigure
              caption={
                <>
                  <b>How SafeScout works.</b> The drone visits sites within its flight budget. At each one it estimates
                  the hazard and how sure it is, runtime monitors check it is still within safe limits, and a decision
                  follows. Values are illustrative, not results.
                </>
              }
            />
          </Block>
          <SectionFoot>
            <TextLink to="/research/">The full research plan</TextLink>
          </SectionFoot>
        </Container>
      </Section>

      <Section id="progress">
        <Container>
          <Chapter>
            <b>02</b> Progress
          </Chapter>
          <SectionHeading eyebrow="Research log" title="Follow my progress">
            {log.intro}
          </SectionHeading>
          <LogList entries={log.entries.slice(0, 3)} compact />
          <SectionFoot>
            <TextLink to="/log/">Open the research log</TextLink>
          </SectionFoot>

          <SubHead id="publications">Peer-reviewed publications</SubHead>
          <PubGrid>
            {publications.map((p, i) => (
              <PublicationCard key={p.doi} pub={p} showSummary={false} index={i} />
            ))}
          </PubGrid>
        </Container>
      </Section>

      <Section id="roots">
        <Container>
          <Chapter>
            <b>03</b> Professional roots
          </Chapter>
          <Roots>
            <div data-reveal>
              <Eyebrow>
                {experience.company} · {experience.period}
              </Eyebrow>
              <h2>Four roles, one company, since I was an intern.</h2>
            </div>
            <div data-reveal style={{ "--i": 1 }}>
              {experience.roots.map(p => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Roots>
          <Ladder />
          <Block>
            <SubHead style={{ marginTop: 0 }}>{integrationCount} integrations and counting</SubHead>
            <IntegrationsTicker />
          </Block>
          <SectionFoot>
            <TextLink to="/experience/">The Dashing story, and every integration</TextLink>
          </SectionFoot>
        </Container>
      </Section>

      <Section id="work">
        <Container>
          <Chapter>
            <b>04</b> Engineering
          </Chapter>
          <SectionHeading eyebrow="Selected engineering" title="Systems built for real operations">
            Alongside research, I design and build software for the electronic components distribution industry. Client
            details stay private, so each case study focuses on the problem, the architecture and the decisions.
          </SectionHeading>
          <WorkGrid>
            <ProjectCard project={lead} wide />
            {rest.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i % 2} />
            ))}
          </WorkGrid>
          <SectionFoot>
            <TextLink to="/projects/">All projects, including earlier work</TextLink>
          </SectionFoot>
        </Container>
      </Section>

      <Section>
        <Container>
          <AboutGrid>
            <div className="photo" data-reveal="scale">
              <StaticImage
                src="../images/profile/Hari_Bhandari.png"
                alt="Hari Bhandari standing by a waterfall"
                layout="fullWidth"
                aspectRatio={0.8}
                transformOptions={{ cropFocus: "center" }}
                placeholder="blurred"
                formats={["auto", "webp", "avif"]}
                breakpoints={[360, 540, 720, 960]}
                quality={78}
                style={{ height: "100%" }}
              />
            </div>
            <div className="copy" data-reveal style={{ "--i": 1 }}>
              <Eyebrow>A little about me</Eyebrow>
              <h2>From Baglung to York, by way of a lot of software.</h2>
              <p>{profile.motivation}</p>
              <div>
                <TextLink to="/about/">More about me</TextLink>
              </div>
            </div>
          </AboutGrid>
        </Container>
      </Section>

      <Section>
        <Container>
          <Cta data-reveal>
            <Eyebrow>Say hello</Eyebrow>
            <h2>
              Working on safer autonomy? <em>Let's talk.</em>
            </h2>
            <p>
              I'm always glad to hear from fellow researchers, potential collaborators and engineering teams, or anyone
              who simply wants to compare notes.
            </p>
            <Actions>
              <Button to="/contact/">
                Get in touch <Arrow size={14} />
              </Button>
              <Button to={profile.links.linkedin} variant="secondary">
                LinkedIn <Arrow dir="upRight" size={14} />
              </Button>
            </Actions>
          </Cta>
        </Container>
      </Section>
    </>
  )
}

export default IndexPage

export const Head = () => <Seo pathname="/" jsonLd={personJsonLd} />
