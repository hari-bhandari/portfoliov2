import React from "react"
import styled, { css } from "styled-components"
import { Link } from "gatsby"

export const bp = {
  sm: "@media (max-width: 640px)",
  md: "@media (max-width: 900px)",
  lg: "@media (min-width: 901px)",
}

export const Container = styled.div`
  width: 100%;
  max-width: calc(var(--max) + var(--gutter) * 2);
  margin: 0 auto;
  padding: 0 var(--gutter);
`

export const Section = styled.section`
  padding: clamp(48px, 7vw, 96px) 0;
  position: relative;

  /* A hairline that fades out at both ends, instead of a hard rule across the page. */
  & + &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    width: min(calc(100% - var(--gutter) * 2), var(--max));
    height: 1px;
    transform: translateX(-50%);
    background: var(--line);
  }
`

/* Shared card surface: a flat sheet with an ink outline. On hover the outline darkens and a
   registration mark appears in the corner, like a crop mark on a proof. Uses ::before for the mark. */
export const cardSurface = css`
  position: relative;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  transition:
    border-color 0.3s var(--ease),
    box-shadow 0.45s var(--ease);

  &:hover,
  &:focus-within {
    border-color: var(--line-strong);
    box-shadow: var(--shadow-lift);
  }
`

/* Small floating labels: a solid slip of paper with an ink edge. */
export const glass = css`
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
`

export const Eyebrow = styled.div`
  font-size: 15px;
  font-weight: 500;
  color: var(--text-muted);
`

export const Lede = styled.p`
  font-size: clamp(18px, 1.6vw, 21px);
  line-height: 1.6;
  color: var(--text-muted);
  max-width: 62ch;
`

const HeadingWrap = styled.header`
  display: grid;
  gap: 18px;
  margin-bottom: clamp(40px, 6vw, 64px);
  max-width: 760px;

  h2 {
    font-size: clamp(30px, 3.6vw, 48px);
    letter-spacing: -0.035em;
  }
`

export const SectionHeading = ({ title, children, as = "h2", id }) => {
  const Tag = as
  return (
    <HeadingWrap data-reveal>
      <Tag id={id}>{title}</Tag>
      {children && <Lede>{children}</Lede>}
    </HeadingWrap>
  )
}

const buttonBase = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  height: 52px;
  padding: 0 22px;
  border-radius: var(--pill);
  font-size: 15.5px;
  font-weight: 500;
  white-space: nowrap;
  transition:
    background-color 0.25s var(--ease),
    color 0.25s var(--ease),
    border-color 0.25s var(--ease);

  svg {
    transition: translate 0.4s var(--ease);
  }
  &:hover svg {
    translate: 3px 0;
  }
  &:active {
    transform: translateY(1px);
  }
`

const primary = css`
  ${buttonBase};
  background: var(--text);
  color: var(--bg);
  border: 1px solid var(--text);
  &:hover {
    background: var(--accent-ink);
    border-color: var(--accent-ink);
    color: var(--on-accent);
  }
`

const secondary = css`
  ${buttonBase};
  background: transparent;
  color: var(--text);
  border: 1px solid var(--line-strong);
  &:hover {
    background: var(--text);
    color: var(--bg);
  }
`

const isExternal = to => /^(https?:|mailto:)/.test(to) || /\.(pdf|xml)$/.test(to)

const StyledInternal = styled(Link)`
  ${p => (p.$variant === "secondary" ? secondary : primary)}
`
const StyledExternal = styled.a`
  ${p => (p.$variant === "secondary" ? secondary : primary)}
`

export const Button = ({ to, variant = "primary", children, ...rest }) =>
  to.startsWith("#") ? (
    <StyledExternal href={to} $variant={variant} {...rest}>
      {children}
    </StyledExternal>
  ) : isExternal(to) ? (
    <StyledExternal href={to} $variant={variant} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </StyledExternal>
  ) : (
    <StyledInternal to={to} $variant={variant} {...rest}>
      {children}
    </StyledInternal>
  )

export const Arrow = ({ dir = "right", size = 16 }) => {
  const rotate = { right: 0, down: 90, left: 180, up: -90, upRight: -45 }[dir]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const TextLinkStyled = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: var(--text);
  border-bottom: 1px solid var(--line-strong);
  padding-bottom: 2px;
  transition:
    border-color 0.3s var(--ease),
    color 0.3s var(--ease);
  &:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
  svg {
    transition: translate 0.4s var(--ease);
  }
  &:hover svg {
    translate: 3px 0;
  }
`

export const TextLink = ({ to, children, ...rest }) => (
  <TextLinkStyled to={to} {...rest}>
    {children} <Arrow size={14} />
  </TextLinkStyled>
)

export const ExternalLink = styled.a.attrs({ target: "_blank", rel: "noopener noreferrer" })`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text);
  font-weight: 500;
  border-bottom: 1px solid var(--line-strong);
  padding-bottom: 1px;
  transition:
    color 0.3s var(--ease),
    border-color 0.3s var(--ease);
  &:hover {
    color: var(--accent);
    border-color: var(--accent);
  }
`

export const Tags = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`

export const Tag = styled.li`
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1;
  padding: 7px 10px;
  border-radius: var(--pill);
  border: 1px solid var(--line);
  color: var(--text-muted);
  background: color-mix(in srgb, var(--text) 4%, transparent);
`

const StatusWrap = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;

  &::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${p => (p.$kind === "live" ? "var(--live)" : p.$kind === "building" ? "var(--building)" : "var(--text-faint)")};
  }
`

export const Status = ({ kind, children }) => <StatusWrap $kind={kind}>{children}</StatusWrap>

export const Prose = styled.div`
  display: grid;
  gap: 1.1em;
  color: var(--text-muted);
  font-size: 18px;
  line-height: 1.7;
  max-width: 64ch;

  p:first-child {
    color: var(--text);
  }
`

export const PageHero = styled.header`
  position: relative;
  padding: calc(var(--nav-h) + clamp(40px, 6vw, 88px)) 0 clamp(36px, 5vw, 72px);
  overflow: hidden;
  isolation: isolate;
  background-color: var(--bg);

  @media (min-width: 1050px) {
    &::before {
      content: "";
      position: absolute;
      z-index: -1;
      pointer-events: none;
      right: 0;
      top: var(--nav-h);
      width: min(45%, calc(50% - 220px));
      height: min(100% - var(--nav-h), 530px);
      background: url("/ridge-small.webp") no-repeat right bottom / auto 113%;
      mask-image: linear-gradient(to right, transparent 4%, black 70%), linear-gradient(to top, transparent, black 28%);
      mask-composite: intersect;
      mix-blend-mode: multiply;
      animation: ridge-in 1.1s var(--ease) backwards;
    }
    :root[data-theme="dark"] &::before {
      mix-blend-mode: screen;
      filter: invert(1);
      opacity: 0.8;
    }
    ${Lede} {
      max-width: min(62ch, 58vw);
    }
  }
  h1::after {
    content: "";
    display: block;
    height: 4px;
    width: 56px;
    background: var(--accent);
    margin-top: 24px;
    transform-origin: left;
    animation: draw-rule 0.85s var(--ease) 0.2s backwards;
  }

  &::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: 0;
    width: min(calc(100% - var(--gutter) * 2), var(--max));
    height: 1px;
    transform: translateX(-50%);
    background: var(--line);
  }

  h1 {
    font-size: clamp(40px, 6vw, 80px);
    letter-spacing: -0.04em;
    margin: 20px 0 24px;
    max-width: 16ch;
  }
  h1 em {
    font-style: normal;
    color: var(--text-faint);
  }
`
