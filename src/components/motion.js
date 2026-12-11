import React, { useEffect, useRef, useState } from "react"
import styled, { keyframes } from "styled-components"
import { prefersReducedMotion, useInView } from "../hooks/motion"

/* ---------- Reading progress ---------- */

const Bar = styled.div`
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 60;
  height: 2px;
  pointer-events: none;
  transform-origin: 0 50%;
  transform: scaleX(var(--read, 0));
  background: var(--grad);
`

/** A hairline at the top of the viewport showing how far down the page the reader is. */
export const ScrollProgress = () => {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      el.style.setProperty("--read", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : "0")
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
  return <Bar ref={ref} aria-hidden="true" />
}

/* ---------- Count up ---------- */

const Num = styled.span`
  font-variant-numeric: tabular-nums;
`

/**
 * Counts up to `value` the first time it scrolls into view. The server renders the final
 * number, so it is correct without JavaScript and for assistive technology.
 */
export const CountUp = ({ value, duration = 1400, format }) => {
  const [ref, inView] = useInView({ threshold: 0.4 })
  const [shown, setShown] = useState(value)
  const fmt = format || (n => Math.round(n).toLocaleString("en-GB"))

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return undefined
    let frame = 0
    const t0 = performance.now()
    const tick = now => {
      const t = Math.min(1, (now - t0) / duration)
      // easeOutExpo: fast at first, then settles on the number.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
      setShown(value * eased)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    setShown(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value, duration])

  return (
    <Num ref={ref}>
      <span aria-hidden="true">{fmt(shown)}</span>
      <span className="visually-hidden">{fmt(value)}</span>
    </Num>
  )
}

/* ---------- Word-by-word headline ---------- */

const wordIn = keyframes`
  from { opacity: 0; transform: translate3d(0, 0.5em, 0) rotate(2deg); filter: blur(6px); }
  to { opacity: 1; transform: none; filter: none; }
`

const Word = styled.span`
  display: inline-block;
  white-space: pre;
  animation: ${wordIn} 0.9s var(--ease) both;
  animation-delay: calc(var(--d, 0ms) + var(--w) * 70ms);
  will-change: transform;
`

/** Splits short headline text into words that rise in one after another (CSS only, readable without JS). */
export const Words = ({ text, delay = 0, offset = 0 }) => {
  const words = text.split(" ")
  return (
    <>
      {words.map((w, i) => (
        <Word key={`${w}-${i}`} style={{ "--w": i + offset, "--d": `${delay}ms` }}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </Word>
      ))}
    </>
  )
}

/* ---------- Marquee ---------- */

const slide = keyframes`
  to { transform: translate3d(-50%, 0, 0); }
`

const MarqueeWrap = styled.div`
  position: relative;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);

  .track {
    display: flex;
    width: max-content;
    animation: ${slide} var(--speed, 48s) linear infinite;
    animation-direction: var(--dir, normal);
  }
  &[data-paused="true"] .track,
  &:hover .track,
  &:focus-within .track {
    animation-play-state: paused;
  }
  .group {
    display: flex;
    flex: none;
    gap: 12px;
    padding-right: 12px;
  }

  @media (prefers-reduced-motion: reduce) {
    -webkit-mask-image: none;
    mask-image: none;
    .track {
      animation: none;
      width: auto;
    }
    .group {
      flex-wrap: wrap;
    }
    .group[aria-hidden="true"] {
      display: none;
    }
  }
`

/**
 * A slow horizontal ticker. The content is rendered twice so the loop is seamless; the copy is
 * hidden from assistive technology. Pauses on hover, focus, when `paused` is set, and whenever it
 * is off-screen; with reduced motion it becomes a plain wrapped list.
 */
export const Marquee = ({ children, speed = 48, reverse = false, paused = false, className }) => {
  const [ref, inView] = useInView({ once: false, rootMargin: "80px", threshold: 0 })
  return (
    <MarqueeWrap
      ref={ref}
      className={className}
      data-paused={paused || !inView}
      style={{ "--speed": `${speed}s`, "--dir": reverse ? "reverse" : "normal" }}
    >
      <div className="track">
        <div className="group">{children}</div>
        <div className="group" aria-hidden="true">
          {children}
        </div>
      </div>
    </MarqueeWrap>
  )
}

/* ---------- Keyword band ---------- */

const BandWrap = styled.div`
  .group {
    gap: 0;
    padding-right: 0;
    align-items: center;
  }
  .kw {
    display: inline-flex;
    align-items: center;
    font-family: var(--font-display);
    font-size: clamp(40px, 6.4vw, 92px);
    line-height: 1.15;
    letter-spacing: -0.03em;
    white-space: nowrap;
    color: var(--text);
  }
  .kw:nth-child(even) {
    font-style: italic;
    color: transparent;
    -webkit-text-stroke: 1px var(--text-faint);
  }
  .kw svg {
    flex: none;
    width: 0.34em;
    height: 0.34em;
    margin: 0 0.42em;
    color: var(--accent);
  }
`

/** A large, slow band of words: decoration only, so it is hidden from assistive technology. */
export const KeywordBand = ({ words, speed = 64 }) => (
  <BandWrap aria-hidden="true">
    <Marquee speed={speed}>
      {words.map(w => (
        <span className="kw" key={w}>
          {w}
          <svg viewBox="0 0 24 24">
            <path
              d="M12 0c.9 6.6 4.5 10.2 12 12-7.500 1.800-11.100 5.400-12 12-.9-6.600-4.500-10.200-12-12C7.500 10.200 11.100 6.600 12 0z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </Marquee>
  </BandWrap>
)
