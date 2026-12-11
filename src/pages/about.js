import React from "react"
import styled from "styled-components"
import { StaticImage } from "gatsby-plugin-image"
import profile from "../content/profile.json"
import skills from "../content/skills.json"
import Seo from "../components/Seo"
import { Words } from "../components/motion"
import { Container, Eyebrow, PageHero, Prose, Section, SectionHeading, Tag, Tags, TextLink, bp } from "../components/ui"

const Intro = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  .photo {
    border-radius: var(--radius);
    overflow: hidden;
    border: 1px solid var(--line);
    aspect-ratio: 4 / 5;
    position: sticky;
    top: calc(var(--nav-h) + 24px);

    ${bp.md} {
      position: static;
      max-width: 440px;
    }
  }
`

const Tiers = styled.div`
  display: grid;
  gap: 0;
  border-top: 1px solid var(--line);

  > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
    gap: 16px 48px;
    padding: 32px 0;
    border-bottom: 1px solid var(--line);

    ${bp.md} {
      grid-template-columns: 1fr;
    }
  }
  h3 {
    font-size: 18px;
    margin-bottom: 6px;
  }
  p {
    font-size: 15px;
    color: var(--text-muted);
  }
`

const AboutPage = () => (
  <>
    <PageHero>
      <Container>
        <Eyebrow>About Hari Bhandari</Eyebrow>
        <h1>
          <Words text="Researcher, engineer, builder" />
        </h1>
      </Container>
    </PageHero>

    <Section>
      <Container>
        <Intro>
          <Prose data-reveal>
            <p>{profile.intro}</p>
            {profile.about.slice(1).map(p => (
              <p key={p}>{p}</p>
            ))}
          </Prose>
          <div className="photo" data-reveal style={{ "--i": 1 }}>
            <StaticImage
              src="../images/profile/Hari_Bhandari.png"
              alt="Hari Bhandari standing by a waterfall"
              layout="fullWidth"
              aspectRatio={0.8}
              placeholder="blurred"
              formats={["auto", "webp", "avif"]}
              breakpoints={[360, 540, 720, 960]}
              quality={78}
              style={{ height: "100%" }}
            />
          </div>
        </Intro>
      </Container>
    </Section>

    <Section>
      <Container>
        <SectionHeading eyebrow="Skills" title="What I work with">
          Grouped by how I actually use them, rather than as one long list.
        </SectionHeading>
        <Tiers>
          {skills.map((t, i) => (
            <div key={t.tier} data-reveal style={{ "--i": i }}>
              <div>
                <h3>{t.tier}</h3>
                <p>{t.note}</p>
              </div>
              <Tags>
                {t.items.map(s => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </Tags>
            </div>
          ))}
        </Tiers>
        <div style={{ marginTop: 40, display: "flex", gap: 32, flexWrap: "wrap" }}>
          <TextLink to="/experience/#education">Education</TextLink>
          <TextLink to="/research/">Research</TextLink>
          <TextLink to="/contact/">Get in touch</TextLink>
        </div>
      </Container>
    </Section>
  </>
)

export default AboutPage

export const Head = () => (
  <Seo
    title="About Hari Bhandari, Safe AI researcher and software engineer"
    label="About"
    description="About Hari Bhandari: PhD researcher in Safe AI at the University of York and senior software engineer at Dashing Distribution Software."
    pathname="/about/"
    type="AboutPage"
  />
)
