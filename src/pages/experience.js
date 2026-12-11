import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import experience from "../content/experience.json"
import profile from "../content/profile.json"
import projects from "../content/projects.json"
import Seo from "../components/Seo"
import { IntegrationsHub, Journey, integrationCount } from "../components/dashing"
import { Words } from "../components/motion"
import {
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
  cardSurface,
} from "../components/ui"

/* What came before the first role on the timeline. */
const Before = styled.aside`
  ${cardSurface};
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: 16px 48px;
  padding: clamp(24px, 3vw, 36px);
  margin-bottom: clamp(40px, 6vw, 64px);

  ${bp.md} {
    grid-template-columns: 1fr;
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
    color: var(--text-muted);
    border: 1px solid var(--line);
  }
  .detail {
    display: grid;
    gap: 16px;
    align-content: start;
  }
  p {
    color: var(--text-muted);
  }
`

const WorkList = styled.ul`
  list-style: none;
  display: grid;
  border-top: 1px solid var(--line);

  li {
    border-bottom: 1px solid var(--line);
  }
  a {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
    gap: 8px 32px;
    padding: 22px 0;
    align-items: baseline;
    transition: color 0.3s var(--ease);

    ${bp.md} {
      grid-template-columns: 1fr;
    }
  }
  a:hover h3 {
    color: var(--accent);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 26px;
    letter-spacing: -0.01em;
    transition: color 0.3s var(--ease);
  }
  p {
    color: var(--text-muted);
    font-size: 16px;
  }
  span {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
  }
`

const Education = styled.ol`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  > li {
    padding: 28px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    display: grid;
    gap: 12px;
    align-content: start;
  }
  .period {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-faint);
  }
  h3 {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 30px;
    letter-spacing: -0.015em;
  }
  .inst {
    color: var(--text-muted);
  }
  ul {
    list-style: none;
    display: grid;
    gap: 8px;
    margin-top: 8px;
    color: var(--text-muted);
    font-size: 16px;
  }
  ul li {
    padding-left: 18px;
    position: relative;
  }
  ul li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 12px;
    width: 8px;
    height: 1px;
    background: var(--accent);
  }
`

const Hero = styled(PageHero)`
  border-bottom: 0;
  padding-bottom: clamp(32px, 5vw, 56px);

  h1 {
    max-width: 15ch;
  }
  h1 em {
    font-style: normal;
    color: var(--text-faint);
  }
`

const Awards = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 40px;
  border-top: 1px solid var(--line);

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  li {
    padding: 20px 0;
    border-bottom: 1px solid var(--line);
    display: grid;
    gap: 4px;
  }
  h3 {
    font-size: 17px;
  }
  p {
    font-size: 15.5px;
    color: var(--text-muted);
  }
`

const Practice = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  > li {
    padding: 26px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    display: grid;
    gap: 12px;
    align-content: start;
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
    color: var(--text-muted);
  }
`

const ExperiencePage = () => (
  <>
    <Hero>
      <Container>
        <Eyebrow>Experience · {experience.company}</Eyebrow>
        <h1>
          <Words text="Where I learned to build things that" /> <em>have to work.</em>
        </h1>
        <Lede>{experience.lede}</Lede>
      </Container>
    </Hero>

    <Section id="journey">
      <Container>
        <SectionHeading eyebrow="Professional roots" title="Intern to senior engineer, in one place">
          {experience.summary} I joined as an intern in 2022 and have grown with the product ever since. This is what I
          shipped at each step.
        </SectionHeading>
        <Before data-reveal>
          <div className="role">
            <time>{experience.before.period}</time>
            <h3>{experience.before.title}</h3>
            <span className="badge">Before Dashing</span>
          </div>
          <div className="detail">
            <p>{experience.before.body}</p>
            <Tags>
              {experience.before.tags.map(t => (
                <Tag key={t}>{t}</Tag>
              ))}
            </Tags>
          </div>
        </Before>
        <Journey />
      </Container>
    </Section>

    <Section id="integrations">
      <Container>
        <SectionHeading eyebrow="Integrations" title={`${integrationCount} systems, one platform`}>
          {experience.integrationsIntro}
        </SectionHeading>
        <IntegrationsHub />
      </Container>
    </Section>

    <Section>
      <Container>
        <SectionHeading eyebrow="How I work" title="What the role involves" />
        <Practice>
          {experience.practice.map((p, i) => (
            <li key={p.title} data-reveal style={{ "--i": i }}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <Tags>
                {p.tags.map(t => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </Tags>
            </li>
          ))}
        </Practice>
      </Container>
    </Section>

    <Section>
      <Container>
        <SectionHeading eyebrow="Selected work" title="Projects at Dashing" />
        <WorkList data-reveal>
          {projects.featured.map(p => (
            <li key={p.slug}>
              <Link to={`/projects/${p.slug}/`}>
                <h3>{p.name}</h3>
                <p>{p.summary}</p>
                <span>{p.status}</span>
              </Link>
            </li>
          ))}
        </WorkList>
        <div style={{ marginTop: 32 }}>
          <TextLink to="/projects/">All projects</TextLink>
        </div>
      </Container>
    </Section>

    <Section id="education">
      <Container>
        <SectionHeading title="Education at the University of York" />
        <Education>
          {profile.education.map((e, i) => (
            <li key={e.award} data-reveal style={{ "--i": i }}>
              <span className="period">{e.period}</span>
              <h3>{e.award}</h3>
              <span className="inst">{e.institution}</span>
              <ul>
                {e.details.map(d => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </li>
          ))}
        </Education>
        <div style={{ marginTop: 56 }}>
          <SectionHeading eyebrow="Recognition" title="Awards and scholarships" />
          <Awards data-reveal>
            {experience.awards.map(a => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </Awards>
        </div>
      </Container>
    </Section>
  </>
)

export default ExperiencePage

export const Head = () => (
  <Seo
    title="Experience: senior software engineer at Dashing Distribution Software"
    label="Experience"
    description="Hari Bhandari's path from intern to senior software engineer at Dashing Distribution Software: roles, what shipped, integrations and education."
    pathname="/experience/"
  />
)
