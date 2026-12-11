import React from "react"
import styled, { keyframes } from "styled-components"
import { Link } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"
import profile from "../content/profile.json"
import projects from "../content/projects.json"
import research from "../content/research.json"
import experience from "../content/experience.json"
import log from "../content/log.json"
import Seo from "../components/Seo"
import TerrainFigure from "../components/scene/TerrainFigure"
import SafeScoutFigure from "../components/SafeScoutFigure"
import Playground from "../components/Playground"
import LogList from "../components/LogList"
import { Equation } from "../components/research"
import { Ladder } from "../components/dashing"
import { Arrow, Container, TextLink, bp } from "../components/ui"

const rise = keyframes`
  from { opacity: 0.01; transform: translate3d(0, 12px, 0); }
  to { opacity: 1; transform: none; }
`

const lift = keyframes`
  from { transform: translate3d(0, 105%, 0); }
  to { transform: none; }
`

const draw = keyframes`
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
`

/* ---------- Opening: the name, one honest paragraph, and the terrain ---------- */

const Hero = styled.section`
  position: relative;
  min-height: min(100svh, 900px);
  display: flex;
  align-items: center;
  padding: calc(var(--nav-h) + 40px) 0 clamp(40px, 7vw, 88px);
  overflow: hidden;

  ${bp.md} {
    min-height: 0;
    display: block;
    padding-bottom: 24px;
  }
`

const settle = keyframes`
  from { opacity: 0; filter: blur(14px); transform: scale(1.05); }
  to { opacity: 1; filter: blur(0); transform: none; }
`

const drift = keyframes`
  to { transform: translate3d(0, 90px, 0); opacity: 0.25; }
`

/* Keeps the terrain tied to the text column, so on a very wide screen it does not run off to the edge. */
const StageBox = styled.div`
  position: absolute;
  z-index: 0;
  inset: 0;
  left: 50%;
  width: min(100%, calc(var(--max) + var(--gutter) * 2 + 280px));
  transform: translateX(-50%);
  pointer-events: none;

  ${bp.md} {
    position: static;
    width: auto;
    transform: none;
  }
`

const Stage = styled.div`
  position: absolute;
  top: 0;
  bottom: 6%;
  left: 38%;
  right: 0;
  -webkit-mask-image:
    linear-gradient(90deg, transparent 20%, #000 62%, #000 86%, transparent 100%),
    linear-gradient(0deg, transparent 0%, #000 26%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(90deg, transparent 20%, #000 62%, #000 86%, transparent 100%),
    linear-gradient(0deg, transparent 0%, #000 26%);
  mask-composite: intersect;

  /* The terrain comes into focus once, then drifts back as the page scrolls away from it. */
  > * {
    height: 100%;
    animation: ${settle} 1.5s var(--ease) 0.1s both;
  }
  @supports (animation-timeline: scroll()) {
    @media (prefers-reduced-motion: no-preference) {
      animation: ${drift} linear both;
      animation-timeline: scroll(root);
      animation-range: 0 90vh;
    }
  }

  figcaption {
    display: none;
  }

  ${bp.md} {
    position: relative;
    top: auto;
    bottom: auto;
    left: auto;
    right: auto;
    height: clamp(260px, 70vw, 420px);
    margin: 0 calc(var(--gutter) * -1) 8px;
    -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
    -webkit-mask-composite: source-over;
    mask-image: linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%);
    mask-composite: add;
  }
`

const Opening = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  gap: clamp(20px, 3vw, 32px);

  .lead,
  .links,
  h1 .role {
    animation: ${rise} 0.9s var(--ease) both;
  }
  h1 .role {
    animation-delay: 0.25s;
  }
  .lead {
    animation-delay: 0.35s;
  }
  .links {
    animation-delay: 0.5s;
  }
  h1 .w {
    display: inline-block;
    overflow: hidden;
    vertical-align: bottom;
    padding-bottom: 0.08em;
    margin-bottom: -0.08em;
  }
  h1 .w > span {
    display: inline-block;
    animation: ${lift} 1s var(--ease) both;
  }
  h1 .w + .w > span {
    animation-delay: 0.09s;
  }

  h1 {
    font-size: clamp(54px, 10.5vw, 150px);
    font-weight: 650;
    line-height: 0.92;
    letter-spacing: -0.04em;
  }
  h1 .name {
    position: relative;
    display: block;
    width: fit-content;
    padding-bottom: 0.08em;
  }
  h1 .role {
    display: block;
    margin-top: clamp(14px, 1.6vw, 22px);
    font-size: clamp(17px, 1.7vw, 22px);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.005em;
    color: var(--text-muted);
  }
  /* One orange rule under the name, drawn once on load. */
  h1 .name::after {
    content: "";
    position: absolute;
    left: 0.02em;
    right: 0;
    bottom: 0;
    height: max(4px, 0.03em);
    background: var(--accent);
    transform-origin: left;
    animation: ${draw} 1.1s var(--ease) 0.45s both;
  }
  .lead {
    max-width: 25em;
    font-family: var(--font-display);
    font-size: clamp(20px, 2.1vw, 28px);
    font-weight: 450;
    line-height: 1.35;
    letter-spacing: -0.015em;
  }
  .lead a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.16em;
    text-decoration-color: var(--line-strong);
    transition: text-decoration-color 0.25s var(--ease);
  }
  .lead a:hover {
    text-decoration-color: var(--accent);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 28px;
    font-size: 16px;
  }
  .note {
    font-size: 13.5px;
    color: var(--text-faint);
  }
`

/* A link that shows a small card about where it goes. The card never takes the pointer and
   never moves the text around it; touch devices just get the link. */
const PeekWrap = styled.span`
  position: relative;

  .pop {
    position: absolute;
    z-index: 5;
    left: 0;
    bottom: calc(100% + 12px);
    width: max-content;
    max-width: min(320px, 78vw);
    display: grid;
    gap: 4px;
    padding: 14px 16px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--line-strong);
    box-shadow: var(--shadow-lift);
    font-family: var(--font-sans);
    font-size: 14.5px;
    font-weight: 400;
    line-height: 1.45;
    letter-spacing: 0;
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
  .pop b {
    font-weight: 600;
    font-size: 15.5px;
    color: var(--text);
  }
  .pop i {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
    font-style: normal;
    font-size: 13.5px;
    color: var(--accent-ink);
  }
  @media (hover: hover) {
    a:hover + .pop,
    a:focus-visible + .pop {
      opacity: 1;
      visibility: visible;
      transform: none;
      filter: none;
      transition:
        opacity 0.32s var(--ease) 0.12s,
        transform 0.42s var(--ease) 0.12s,
        filter 0.32s var(--ease) 0.12s,
        visibility 0s 0.12s;
    }
  }
`

const Peek = ({ href, to, title, note, where, children }) => {
  const id = React.useMemo(() => `peek-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, [title])
  return (
    <PeekWrap>
      {to ? (
        <Link to={to} aria-describedby={id}>
          {children}
        </Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-describedby={id}>
          {children}
        </a>
      )}
      <span className="pop" role="tooltip" id={id}>
        <b>{title}</b>
        <span>{note}</span>
        <i>
          {where} <Arrow dir={to ? "right" : "upRight"} size={11} />
        </i>
      </span>
    </PeekWrap>
  )
}

const InlineLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-weight: 500;
  border-bottom: 1px solid var(--text);
  transition:
    color 0.25s var(--ease),
    border-color 0.25s var(--ease);

  svg {
    transition: transform 0.35s var(--ease);
  }
  &:hover {
    color: var(--accent-ink);
    border-color: var(--accent);
  }
  &:hover svg {
    transform: translateX(4px);
  }
`

/* ---------- Body: a label in the margin, the content beside it ---------- */

const Row = styled.section`
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 20px clamp(24px, 5vw, 72px);
  padding: clamp(40px, 6vw, 80px) 0;
  border-top: 1px solid var(--line-strong);

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  > h2 {
    position: sticky;
    top: calc(var(--nav-h) + 20px);
    align-self: start;
    font-family: var(--font-sans);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0;
    line-height: 1.4;

    ${bp.md} {
      position: static;
    }
  }
  > div {
    display: grid;
    gap: clamp(24px, 3.4vw, 44px);
    min-width: 0;
  }
`

const Prose = styled.div`
  display: grid;
  gap: 1em;
  max-width: 40em;
  font-size: 18px;
  line-height: 1.65;
  color: var(--text-muted);

  .big {
    font-family: var(--font-display);
    font-size: clamp(22px, 2.3vw, 30px);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  a {
    color: var(--text);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
    text-decoration-color: var(--line-strong);
    transition: text-decoration-color 0.25s var(--ease);
  }
  a:hover {
    text-decoration-color: var(--accent);
  }
`

const List = styled.ol`
  list-style: none;
  border-top: 1px solid var(--line-strong);

  > li {
    border-bottom: 1px solid var(--line-strong);
  }
  .item {
    display: grid;
    grid-template-columns: 5.5em minmax(0, 1fr) auto;
    gap: 6px 20px;
    align-items: baseline;
    padding: 18px 0;

    ${bp.sm} {
      grid-template-columns: 1fr;
    }
  }
  .item.linked {
    position: relative;
    transition: padding-left 0.35s var(--ease);
  }
  .item.linked h3 a::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  .item.linked:hover {
    padding-left: 10px;
  }
  .item.linked:hover h3 {
    color: var(--accent-ink);
  }
  .key {
    font-family: var(--font-mono);
    font-size: 12.5px;
    color: var(--text-faint);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(18px, 1.7vw, 21px);
    line-height: 1.2;
    letter-spacing: -0.012em;
    transition: color 0.25s var(--ease);
  }
  p {
    margin-top: 4px;
    font-size: 15.5px;
    color: var(--text-muted);
    max-width: 44em;
  }
  .meta {
    font-size: 13.5px;
    color: var(--text-faint);
    white-space: nowrap;
  }
  .meta a {
    border-bottom: 1px solid var(--line-strong);
  }
  .meta a:hover {
    color: var(--accent-ink);
    border-color: var(--accent);
  }
  .meta a + a {
    margin-left: 14px;
  }
`

const About = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 56px);
  align-items: start;

  ${bp.sm} {
    grid-template-columns: 1fr;
  }
  .photo {
    aspect-ratio: 4 / 5;
    overflow: hidden;
    max-width: 320px;
  }
`

const IndexPage = () => {
  const { safescout, publications } = research

  return (
    <>
      <Hero aria-labelledby="hero-title">
        <StageBox>
          <Stage>
            <TerrainFigure label="An illustrative animation of a drone surveying a terrain map and choosing to inspect uncertain, high-risk areas first." />
          </Stage>
        </StageBox>
        <Container>
          <Opening>
            <h1 id="hero-title">
              <span className="name">
                <span className="w">
                  <span>Hari</span>
                </span>{" "}
                <span className="w">
                  <span>Bhandari</span>
                </span>
              </span>{" "}
              <span className="role">AI safety researcher and software engineer</span>
            </h1>
            <p className="lead">
              I'm a PhD researcher in{" "}
              <Peek
                href={profile.links.saints}
                title="SAINTS Centre for Doctoral Training"
                note="The UKRI centre for doctoral training in safe AI at York, where my PhD sits."
                where="york.ac.uk"
              >
                Safe AI
              </Peek>{" "}
              at the{" "}
              <Peek
                href={profile.links.york}
                title="University of York"
                note="Where I took my BEng in Computer Science and now my PhD."
                where="york.ac.uk"
              >
                University of York
              </Peek>
              , working on how a drone can tell when{" "}
              <Peek
                to="/research/"
                title="SafeScout"
                note="My PhD project: uncertainty-aware drone inspection for hazard assessment after disasters."
                where="Read the research plan"
              >
                its own perception is unreliable
              </Peek>
              . I'm also a senior software engineer at{" "}
              <Peek
                href={profile.links.dashing}
                title="Dashing Distribution Software"
                note="Software that electronic component distributors run their businesses on. I joined in 2022."
                where="dashingdisty.com"
              >
                Dashing Distribution Software
              </Peek>
              . Since 2015 I've loved building products that help businesses and make people's lives easier.
            </p>
            <div className="links">
              <InlineLink to="/research/">
                The research <Arrow size={14} />
              </InlineLink>
              <InlineLink to="/playground/">
                Try the playground <Arrow size={14} />
              </InlineLink>
              <InlineLink to="/log/">
                Research log <Arrow size={14} />
              </InlineLink>
            </div>
            <p className="note">The terrain is an illustrative animation, not data.</p>
          </Opening>
        </Container>
      </Hero>

      <Container>
        <Row id="research">
          <h2>Research</h2>
          <div>
            <Prose data-reveal>
              <p className="big">{safescout.question}</p>
              <p>
                That is the question behind {safescout.name}, my PhD project: {safescout.title}. It is early-stage work,
                so what follows is a plan and a way of thinking about the problem, not results.
              </p>
            </Prose>
            <Equation equation={safescout.equation} />
            <List data-reveal>
              {safescout.questions.map(q => (
                <li key={q.id}>
                  <div className="item">
                    <span className="key">{q.id}</span>
                    <div>
                      <h3>{q.title}</h3>
                      <p>{q.short}</p>
                    </div>
                    <span className="meta">{q.state === "now" ? "Current focus" : "Planned"}</span>
                  </div>
                </li>
              ))}
            </List>
            <SafeScoutFigure
              caption={
                <>
                  <b>How SafeScout works.</b> The drone visits sites within its flight budget. At each one it estimates
                  the hazard and how sure it is, runtime monitors check it is still within safe limits, and a decision
                  follows. Values are illustrative, not results.
                </>
              }
            />
            <Prose data-reveal>
              {safescout.beyond.impact.map(p => (
                <p key={p}>{p}</p>
              ))}
              <p>{safescout.beyond.intro}</p>
            </Prose>
            <div>
              <TextLink to="/research/">The full research plan</TextLink>
            </div>
          </div>
        </Row>

        <Row id="playground">
          <h2>Playground</h2>
          <div>
            <Prose data-reveal>
              <p>
                A small game I built to explain the idea. The detector has called every square clear, and some of those
                calls are wrong. You have one battery: choose where a second look is worth it, then watch how a
                risk-aware planner would have flown the same map.
              </p>
            </Prose>
            <div data-reveal>
              <Playground />
            </div>
          </div>
        </Row>

        <Row id="progress">
          <h2>Research log</h2>
          <div>
            <LogList entries={log.entries.slice(0, 3)} compact />
            <div>
              <TextLink to="/log/">All entries</TextLink>
            </div>
          </div>
        </Row>

        <Row id="publications">
          <h2>Publications</h2>
          <div>
            <List data-reveal>
              {publications.map(p => (
                <li key={p.doi}>
                  <div className="item">
                    <span className="key">{p.year}</span>
                    <div>
                      <h3>{p.title}</h3>
                      <p>
                        {p.authors.join(" and ")}. <em>{p.venue}</em>
                        {p.detail ? `, ${p.detail}` : ""}.
                      </p>
                    </div>
                    <span className="meta">
                      <a
                        href={`https://doi.org/${p.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`DOI for ${p.title} (opens in a new tab)`}
                      >
                        DOI
                      </a>
                      {p.pdf && (
                        <a
                          href={p.pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`PDF of ${p.title} (opens in a new tab)`}
                        >
                          PDF
                        </a>
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </List>
          </div>
        </Row>

        <Row id="work">
          <h2>Work</h2>
          <div>
            <Prose data-reveal>
              {experience.roots.map(p => (
                <p key={p}>{p}</p>
              ))}
            </Prose>
            <Ladder />
            <List data-reveal>
              {projects.featured.map(p => (
                <li key={p.slug}>
                  <div className="item linked">
                    <span className="key">{p.kicker}</span>
                    <div>
                      <h3>
                        <Link to={`/projects/${p.slug}/`}>{p.name}</Link>
                      </h3>
                      <p>{p.summary}</p>
                    </div>
                    <span className="meta">{p.status}</span>
                  </div>
                </li>
              ))}
            </List>
            <div>
              <TextLink to="/experience/">Everything I shipped at Dashing</TextLink>
            </div>
          </div>
        </Row>

        <Row id="about">
          <h2>About</h2>
          <div>
            <About data-reveal>
              <div className="photo">
                <StaticImage
                  src="../images/profile/Hari_Bhandari.png"
                  alt="Hari Bhandari standing by a waterfall"
                  layout="fullWidth"
                  aspectRatio={0.8}
                  transformOptions={{ cropFocus: "center" }}
                  placeholder="dominantColor"
                  formats={["auto", "webp", "avif"]}
                  breakpoints={[320, 480, 640]}
                  quality={78}
                  style={{ height: "100%" }}
                />
              </div>
              <Prose>
                <p>{profile.about[0]}</p>
                <p>{profile.about[4]}</p>
                <div>
                  <TextLink to="/about/">More about me</TextLink>
                </div>
              </Prose>
            </About>
          </div>
        </Row>

        <Row id="contact">
          <h2>Contact</h2>
          <div>
            <Prose>
              <p className="big">
                <a href={`mailto:${profile.links.email}`}>{profile.links.email}</a>
              </p>
              <p>
                I'm glad to hear from other researchers, possible collaborators and engineering teams. I'm also on{" "}
                <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>{" "}
                and{" "}
                <a href={profile.links.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                , or you can <Link to="/contact/">send a message here</Link>.
              </p>
            </Prose>
          </div>
        </Row>
      </Container>
    </>
  )
}

export default IndexPage

export const Head = () => (
  <Seo
    pathname="/"
    type="ProfilePage"
    description="Hari Bhandari is a PhD researcher in Safe AI at the University of York and a senior software engineer at Dashing Distribution Software."
  />
)
