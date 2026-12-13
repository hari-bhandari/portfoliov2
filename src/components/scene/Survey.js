import React, { useEffect, useRef, useState } from "react"
import styled, { keyframes } from "styled-components"
import { bp } from "../ui"
import { useInView, useReducedMotion } from "../../hooks/motion"

const arrive = keyframes`
  from { opacity: 0; transform: translateY(26px); }
`
const plot = keyframes`
  from { stroke-dashoffset: 32; }
`
const recede = keyframes`
  to { translate: 0 12%; opacity: 0.3; }
`

const Scene = styled.figure`
  position: absolute;
  inset: 0;
  margin: 0;
  pointer-events: none;
  animation: ${arrive} 1.2s var(--ease) backwards;

  .art {
    position: absolute;
    inset: 0;
    isolation: isolate;
    background: var(--bg);
  }
  @supports (animation-timeline: scroll()) {
    @media (min-width: 901px) and (prefers-reduced-motion: no-preference) {
      .art {
        animation: ${recede} linear both;
        animation-timeline: scroll(root);
        animation-range: 0 90vh;
      }
    }
  }
  img,
  svg.landscape {
    position: absolute;
    width: 100%;
    height: 100%;
  }
  img {
    mask-image:
      linear-gradient(to top, transparent 6%, black 24%),
      radial-gradient(ellipse 50% 44% at 7% 42%, transparent 65%, black);
    mask-composite: intersect;
    mix-blend-mode: multiply;
  }
  :root[data-theme="dark"] & img {
    filter: invert(1);
    mix-blend-mode: screen;
    opacity: 0.82;
  }
  .route {
    animation: ${plot} 2.6s linear infinite;
    mask-image: linear-gradient(to top, transparent 6%, black 18%);
  }
  .blade {
    transform-box: fill-box;
    transform-origin: center;
    animation: spin-blade 160ms linear infinite;
  }
  @keyframes spin-blade {
    0%,
    100% {
      transform: scaleX(1);
    }
    50% {
      transform: scaleX(0.32);
    }
  }
  &[data-moving="false"] .route,
  &[data-moving="false"] .blade {
    animation-play-state: paused;
  }

  .map {
    position: absolute;
    inset: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: none;
    border: 0;
    pointer-events: auto;
    cursor: var(--cursor-scan);
    clip-path: polygon(36% 76%, 58% 54%, 73% 44%, 89% 24%, 100% 36%, 100% 90%, 36% 90%);
  }
  .map:focus-visible + svg .target {
    stroke: var(--text);
    stroke-width: 4;
  }
  figcaption {
    position: absolute;
    right: max(var(--gutter), (100% - var(--max)) / 2);
    bottom: 24px;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    font-size: 14px;
    color: var(--text-muted);
  }
  figcaption button {
    pointer-events: auto;
    display: grid;
    place-items: center;
    padding: 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid var(--line-strong);
    background: var(--bg);
    color: var(--text);
    transition:
      background 0.25s,
      color 0.25s;
  }
  figcaption button:hover {
    background: var(--text);
    color: var(--bg);
  }
  figcaption span {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  figcaption b {
    font-weight: 550;
    color: var(--text);
  }
  figcaption b::after {
    content: "·";
    margin-left: 10px;
  }
  ${bp.md} {
    position: relative;
    height: clamp(350px, 94vw, 520px);
    margin-top: -22px;
    .art {
      left: -80%;
      bottom: 40px;
    }
    img {
      mask-image: linear-gradient(to top, transparent, black 20%);
    }
    figcaption {
      font-size: 13px;
      bottom: 12px;
    }
    .drone {
      scale: 1.25;
    }
  }
  @media (min-aspect-ratio: 17/10) {
    .drone {
      scale: 1 1.23;
    }
  }
  @media (min-width: 550px) and (max-width: 900px) {
    .drone {
      scale: 1 1.6;
    }
  }
  @media (max-width: 375px) {
    figcaption {
      gap: 6px;
      font-size: 12px;
      right: 12px;
    }
    figcaption span {
      gap: 5px;
    }
    figcaption b::after {
      margin-left: 5px;
    }
  }
`

// Draw the craft in the same coordinate system as the terrain and sensor.
const Quadcopter = () => (
  <g className="drone" fill="currentColor" strokeLinejoin="round">
    {[-1, 1].map(side => (
      <g key={side} transform={`scale(${side} 1)`}>
        <path d="M5 -6L35 -15L35 -9L13 -1Z" />
        <path d="M12 0L52 -4L52 2L11 7ZM43 2H49L51 14H48Z" />
        {[
          [34, -15],
          [51, -5],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <rect x="-5" y="-4" width="10" height="10" rx="2" />
            <ellipse cy="-6" rx="27" ry="3.4" opacity=".22" />
            <ellipse className="blade" cy="-6" rx="26" ry="1" />
            <path d="M-3 -7H3V-4H-3Z" />
            <rect x="-4" y="3" width="8" height="2" fill="var(--accent)" />
          </g>
        ))}
      </g>
    ))}
    <path d="M-23 -3L-14 -11H14L23 -3L17 8H-17Z" />
    <path d="M-16 -4L-10 -9H10L16 -4Z" fill="var(--bg)" opacity=".32" />
    <path d="M-14 -1H-6M6 -1H14" stroke="var(--accent)" strokeWidth="2.5" />
    <rect x="-9" y="6" width="18" height="13" rx="4" stroke="var(--bg)" />
    <circle cy="12.5" r="4.5" fill="var(--bg)" />
    <circle cy="12.5" r="3" fill="var(--accent)" />
  </g>
)

const sites = [
  [990, 542],
  [1184, 389],
  [1340, 565],
  [842, 647],
]
const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

const Survey = () => {
  const [figure, visible] = useInView({ once: false, rootMargin: "0px", threshold: 0 })
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const moving = visible && !paused && !reduced
  const craft = useRef(null)
  const scan = useRef(null)
  const beam = useRef(null)
  const pulse = useRef(null)
  const flight = useRef({ x: 990, y: 542, time: 0, next: 5, index: 0, goal: sites[0] })
  const drawStill = useRef(null)

  useEffect(() => {
    const f = flight.current
    let frame
    let last = performance.now()
    const draw = now => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (moving) f.time += dt
      if (f.time > f.next) {
        f.index = (f.index + 1) % sites.length
        f.goal = sites[f.index]
        f.next = f.time + 6
      }

      // The gimbal tracks the survey point while the craft stays above the ridge.
      const dx = f.goal[0] - f.x
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 1.75)
      f.x += dx * ease
      f.y += (f.goal[1] - f.y) * ease
      const x = Math.max(920, 992 + (f.x - 990) * 0.51) + 7 * Math.sin(f.time * 0.85)
      const y = 244 + (f.y - 542) * 0.34 + 6 * Math.sin(f.time * 1.9)
      const tilt = (reduced ? 0 : clamp(dx / 30, -10, 10)) - 4 + 2 * Math.sin(f.time)
      craft.current.setAttribute("transform", `translate(${x} ${y}) rotate(${tilt})`)
      beam.current.setAttribute("d", `M${x} ${y + 16} L${f.x - 75} ${f.y} a75 24 0 0 0 150 0Z`)
      scan.current.setAttribute("transform", `translate(${f.x} ${f.y})`)
      const wave = (f.time * 0.45) % 1
      pulse.current.setAttribute("transform", `scale(${0.4 + wave * 1.1})`)
      pulse.current.style.opacity = 1 - wave
      if (moving) frame = requestAnimationFrame(draw)
    }
    drawStill.current = reduced ? () => draw(last) : null
    draw(last)
    return () => cancelAnimationFrame(frame)
  }, [moving, reduced])

  const redirect = event => {
    const f = flight.current
    if (event.detail === 0) {
      f.index = (f.index + 1) % sites.length
      f.goal = sites[f.index]
    } else {
      const box = event.currentTarget.getBoundingClientRect()
      f.goal = [(1440 * (event.clientX - box.left)) / box.width, (900 * (event.clientY - box.top)) / box.height]
    }
    f.next = f.time + 6
    if (paused) setPaused(false)
    drawStill.current?.()
  }

  return (
    <Scene ref={figure} data-moving={moving}>
      <div className="art">
        <img
          src="/ridge.webp"
          srcSet="/ridge-small.webp 1440w, /ridge.webp 2400w"
          sizes="(max-width: 900px) 180vw, 100vw"
          alt=""
          width="2400"
          height="1500"
        />
        <button type="button" className="map" aria-label="Aim the drone at the next survey point" onClick={redirect} />
        <svg className="landscape" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <g fill="none" stroke="var(--accent)">
            <path
              className="route"
              strokeWidth="2.2"
              strokeDasharray="9 7"
              d="M392 931 C520 675 750 774 842 647 S942 593 990 542 S1148 374 1184 389 S1276 572 1340 565 S1412 521 1470 509"
            />
            {sites.map(([x, y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle r="14" fill="var(--accent)" fillOpacity=".15" strokeOpacity=".65" />
                <circle r="6.5" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2.5" />
              </g>
            ))}
            <path
              ref={beam}
              d="M992 260L915 542a75 24 0 0 0 150 0Z"
              fill="var(--accent)"
              fillOpacity=".12"
              strokeOpacity=".65"
              strokeWidth="1.3"
            />
            <g ref={scan} transform="translate(990 542)">
              <ellipse ref={pulse} rx="75" ry="24" strokeWidth="2" />
              <ellipse className="target" rx="75" ry="24" strokeWidth="2" fill="var(--accent)" fillOpacity=".08" />
              <circle r="6" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2" />
            </g>
          </g>
          <g ref={craft} transform="translate(992 244) rotate(-4)">
            <Quadcopter />
          </g>
        </svg>
      </div>
      <figcaption>
        <span>
          <b>SafeScout illustration</b>
          {paused ? "Paused" : "Tap terrain to scan"}
        </span>
        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused(p => !p)}
            aria-label={paused ? "Resume flight" : "Pause flight"}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={paused ? "M3 1L15 8L3 15Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"} />
            </svg>
          </button>
        )}
      </figcaption>
    </Scene>
  )
}

export default Survey
