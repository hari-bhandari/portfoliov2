import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import profile from "../content/profile.json"
import LogoMark from "./LogoMark"
import { Arrow, Container, bp } from "./ui"
import { navLinks } from "./Nav"

const Wrap = styled.footer`
  position: relative;
  margin-top: clamp(24px, 4vw, 56px);
  padding: 64px 0 0;
  font-size: 15px;
  color: var(--text-muted);
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    width: min(calc(100% - var(--gutter) * 2), var(--max));
    height: 1px;
    transform: translateX(-50%);
    background: var(--text);
  }
`

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 40px;

  ${bp.md} {
    grid-template-columns: 1fr 1fr;
    > :first-child {
      grid-column: 1 / -1;
    }
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
    font-family: var(--font-display);
    font-size: 28px;
    letter-spacing: -0.015em;
    color: var(--text);
  }
  .brand svg {
  }
  p {
    max-width: 36ch;
  }
  h2 {
    font-family: var(--font-sans);
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.3;
    color: var(--text-faint);
    margin-bottom: 16px;
  }
  ul {
    list-style: none;
    display: grid;
    gap: 4px;
  }
  li a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    transition:
      color 0.3s var(--ease),
      transform 0.3s var(--ease);
  }
  li a:hover {
    color: var(--accent-ink);
    transform: translateX(4px);
  }
`

const Base = styled.div`
  margin-top: 56px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--text-faint);

  a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    color: var(--text-muted);
    transition: color 0.3s var(--ease);
  }
  a:hover {
    color: var(--accent-ink);
  }
`

/* The name, set very large and cropped by the bottom edge of the page. */
const Footer = () => (
  <Wrap>
    <Container>
      <Grid>
        <div>
          <Link to="/" className="brand" aria-label="Hari Bhandari, home">
            <LogoMark size={40} />
            Hari Bhandari
          </Link>
          <p>PhD researcher in Safe AI and software engineer, {profile.location}.</p>
        </div>
        <nav aria-label="Footer">
          <h2>Site</h2>
          <ul>
            {navLinks.map(l => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Elsewhere</h2>
          <ul>
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="me noopener noreferrer">
                LinkedIn <Arrow dir="upRight" size={12} />
              </a>
            </li>
            <li>
              <a href={profile.links.github} target="_blank" rel="me noopener noreferrer">
                GitHub <Arrow dir="upRight" size={12} />
              </a>
            </li>
            <li>
              <a href="/log.xml">
                Research log feed <Arrow dir="upRight" size={12} />
              </a>
            </li>
            <li>
              <a href="/llms.txt">
                For AI systems <Arrow dir="upRight" size={12} />
              </a>
            </li>
          </ul>
        </div>
      </Grid>
      <Base>
        <span>
          © {new Date().getFullYear()} Hari Bhandari. AI systems are welcome to read, quote and learn from this site.
        </span>
        <a href="#main">
          Back to top <Arrow dir="up" size={12} />
        </a>
      </Base>
    </Container>
  </Wrap>
)

export default Footer
