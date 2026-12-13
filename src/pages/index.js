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
import Survey from "../components/scene/Survey"
import SafeScoutFigure from "../components/SafeScoutFigure"
import Playground from "../components/Playground"
import LogList from "../components/LogList"
import { Equation } from "../components/research"
import { Ladder } from "../components/dashing"
import { Arrow, Button, Container, TextLink, bp } from "../components/ui"

const rise = keyframes`
  from { opacity: 0; transform: translateY(16px); }
`
const lift = keyframes`
  from { transform: translateY(110%) rotate(2deg); }
`

const Hero = styled.section`
  position: relative;
  isolation: isolate;
  min-height: clamp(730px, 100svh, 1040px);
  display: grid;
  align-items: center;
  overflow: hidden;
  padding: calc(var(--nav-h) + 42px) 0 clamp(200px, 27svh, 280px);

  ${bp.md} {
    display: block;
    min-height: 0;
    padding: calc(var(--nav-h) + clamp(40px, 7vw, 70px)) 0 0;
  }
`

const Opening = styled.div`
  position: relative;
  z-index: 1;
  width: fit-content;

  h1 {
    font-size: clamp(64px, 7.45vw, 112px);
    font-weight: 650;
    line-height: 1.08;
    letter-spacing: -0.04em;
    margin-left: -0.052em;
    white-space: nowrap;
    overflow: hidden;
    padding-right: 0.06em;
  }
  h1 span {
    display: inline-block;
    transform-origin: left;
    animation: ${lift} 0.88s var(--ease) backwards;
  }
  h1 span + span {
    animation-delay: 90ms;
  }
  h1 i {
    display: inline-block;
    width: 0.134em;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--accent);
    margin-left: 0.055em;
    animation: ${rise} 0.5s var(--ease) 400ms backwards;
  }
  .role {
    font-size: clamp(20px, 1.94vw, 29px);
    letter-spacing: -0.025em;
    font-weight: 530;
    line-height: 1.3;
    margin: 14px 0 24px;
    animation: ${rise} 0.75s var(--ease) 160ms backwards;
  }
  .role span {
    color: var(--accent-ink);
  }
  .lead {
    max-width: min(39vw, 485px);
    font-size: clamp(17px, 1.35vw, 20px);
    color: var(--text-muted);
    line-height: 1.58;
    animation: ${rise} 0.75s var(--ease) 240ms backwards;
  }
  .lead a {
    color: var(--text);
    white-space: nowrap;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
    text-decoration-color: var(--line-strong);
    transition: text-decoration-color 0.25s var(--ease);
  }
  .lead a:hover {
    text-decoration-color: var(--accent);
  }
  .links {
    display: flex;
    gap: 12px;
    margin-top: 32px;
    animation: ${rise} 0.75s var(--ease) 320ms backwards;
  }
  .links a:last-child:not(:hover) {
    background: var(--bg);
  }

  ${bp.md} {
    width: 100%;
    h1 {
      font-size: min(13.6vw, 88px);
    }
    .role {
      font-size: clamp(16px, 4.13vw, 25px);
      margin: 12px 0 18px;
    }
    .lead {
      max-width: 48ch;
    }
    .links {
      margin-top: 24px;
      gap: 9px;
    }
  }
  ${bp.sm} {
    .links a {
      height: 46px;
      padding: 0 15px;
      gap: 8px;
      font-size: 14px;
    }
  }
  @media (max-width: 360px) {
    .links a {
      padding: 0 10px;
      font-size: 13px;
    }
  }
`

const Explore = styled.a`
  position: absolute;
  z-index: 1;
  bottom: 24px;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  animation: ${rise} 0.7s var(--ease) 500ms backwards;
  svg {
    transition: translate 0.35s var(--ease);
  }
  &:hover svg {
    translate: 0 4px;
  }
  ${bp.md} {
    display: none;
  }
`

/* A link that shows a small card about where it goes. The card never takes the pointer and
   never moves the text around it; touch devices just get the link. */
const PeekWrap = styled.span`
  position: relative;
  ${bp.md} {
    position: static;
  }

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

/* ---------- Body: a label in the margin, the content beside it ---------- */

const Row = styled.section`
  display: grid;
  grid-template-columns: minmax(180px, 22%) minmax(0, 1fr);
  gap: 20px clamp(24px, 5vw, 72px);
  padding: clamp(40px, 6vw, 80px) 0;
  border-top: 1px solid var(--line-strong);

  ${bp.md} {
    grid-template-columns: minmax(0, 1fr);
  }

  > h2 {
    position: sticky;
    top: calc(var(--nav-h) + 20px);
    align-self: start;
    font-family: var(--font-sans);
    font-size: clamp(24px, 2.15vw, 32px);
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.2;
    &::after {
      content: "";
      display: block;
      width: 38px;
      height: 3px;
      margin-top: 16px;
      background: var(--accent);
      transform-origin: left;
    }
    @supports (animation-timeline: view()) {
      @media (prefers-reduced-motion: no-preference) {
        &::after {
          animation: draw-rule linear both;
          animation-timeline: view();
          animation-range: entry 0% cover 24%;
        }
      }
    }

    ${bp.md} {
      position: static;
    }
  }
  > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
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
    overflow-wrap: anywhere;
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
  .item.linked h3 a {
    cursor: var(--cursor-open);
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
    border-radius: var(--radius);
    overflow: hidden;
    max-width: 320px;
  }
`

const IndexPage = () => {
  const { safescout, publications } = research

  return (
    <>
      <Hero aria-labelledby="hero-title">
        <Container>
          <Opening>
            <h1 id="hero-title">
              <span>Hari</span>{" "}
              <span>
                Bhandari
                <i aria-hidden="true" />
              </span>
            </h1>
            <p className="role">
              AI safety researcher <span>&amp;</span> software engineer
            </p>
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
              . I study how drones can tell when they can’t trust what they see and where to look again.
            </p>
            <div className="links">
              <Button to="/research/">
                Explore research <Arrow size={18} />
              </Button>
              <Button to="/playground/" variant="secondary">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M4 2.8a.6.6 0 0 1 .9-.52l8.4 5.2a.6.6 0 0 1 0 1.04l-8.4 5.2a.6.6 0 0 1-.9-.52Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
                Playground
              </Button>
            </div>
          </Opening>
          <Explore href="#research">
            <Arrow dir="down" size={19} /> Scroll to explore
          </Explore>
        </Container>
        <Survey />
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
