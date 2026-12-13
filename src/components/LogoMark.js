import React, { useEffect, useRef } from "react"
import styled, { keyframes } from "styled-components"
import mark from "./logo.json"

const rise = keyframes`
  from { transform: scaleY(0); }
`
const trace = keyframes`
  from { stroke-dashoffset: 1; }
`
const approach = keyframes`
  0% { opacity: 0; transform: translate(-12px, -5px) rotate(-24deg); }
  42% { opacity: 1; transform: translate(2.3px, -3px) rotate(9deg); }
  72% { transform: translate(-0.5px, 0.4px) rotate(-3deg); }
  100% { transform: none; }
`
const hover = keyframes`
  50% { transform: translateY(-0.85px); }
`
const pulse = keyframes`
  0% { opacity: 0; transform: scale(0.1); }
  20% { opacity: 0.92; }
  100% { opacity: 0; transform: scale(1); }
`
const idle = keyframes`
  0%, 86% { opacity: 0; transform: scale(0.1); }
  88% { opacity: 0.65; }
  100% { opacity: 0; transform: scale(1); }
`
const sweep = keyframes`
  0% { opacity: 0; stroke-dashoffset: 0.25; }
  20%, 75% { opacity: 1; }
  100% { opacity: 0; stroke-dashoffset: -1; }
`
const pass = keyframes`
  0% { transform: translate(0, -1px); }
  22% { transform: translate(-5px, -2px) rotate(-9deg); }
  72% { transform: translate(5px, -2px) rotate(9deg); }
  100% { transform: translate(0, -1px); }
`

const Mark = styled.svg`
  flex: none;
  overflow: visible;
  color: ${mark.ink};

  .echo,
  .highlight,
  .beam {
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 0.48s var(--ease);
    .post {
      transform-origin: 16px 26px;
      animation: ${rise} 0.52s var(--ease) 80ms backwards;
    }
    .post + .post {
      animation-delay: 160ms;
    }
    .ridge {
      stroke-dasharray: 1;
      animation: ${trace} 0.55s var(--ease) 280ms backwards;
    }
    .arrival,
    .flight,
    .bank {
      transform-origin: 16px 7px;
    }
    .arrival {
      animation: ${approach} 0.8s cubic-bezier(0.4, 0, 0.25, 1) 150ms backwards;
    }
    .float {
      animation: ${hover} 3s ease-in-out 1s infinite;
    }
    .echo {
      transform-origin: 16px 14.5px;
      animation:
        ${pulse} 0.8s var(--ease) 840ms,
        ${idle} 8s ease-out 1.65s infinite;
    }
    .highlight {
      stroke-dasharray: 0.25 1;
      animation: ${sweep} 0.7s ease-in-out 550ms;
    }
    .flight,
    .bank,
    .beam {
      transition:
        transform 0.4s var(--ease),
        opacity 0.2s ease;
    }
    .beam {
      transform-origin: 16px 9px;
      transform: scaleY(0);
    }

    a:is(:hover, :focus-visible) & {
      transform: scale(1.13);
      .flight {
        animation: ${pass} 1.7s ease-in-out both;
      }
      .beam {
        opacity: 0.82;
        transform: scaleY(1);
      }
      .highlight {
        animation: ${sweep} 1.2s ease-in-out 180ms 2;
      }
      .echo {
        animation: ${pulse} 1.2s ease-out 0.25s infinite;
      }
    }
    a:hover &.tracking {
      .flight {
        animation: none;
        transform: translate(var(--flight-x), var(--flight-y));
        transition: transform 240ms ease-out;
      }
      .bank {
        transform: rotate(var(--bank));
      }
      .beam {
        transform: skewX(var(--bank));
      }
    }
    a:active && {
      transform: scale(0.95);
      transition-duration: 100ms;
    }
  }
`

const clamp = value => Math.min(1, Math.max(-1, value))

const LogoMark = ({ size = 32, ...props }) => {
  const ref = useRef(null)

  useEffect(() => {
    const svg = ref.current
    const link = svg.closest("a")
    if (!link) return
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)")
    let frame
    const move = event => {
      if (!motion.matches || event.pointerType === "touch") return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = link.getBoundingClientRect()
        const x = clamp((2 * (event.clientX - box.left)) / box.width - 1)
        const y = clamp(((event.clientY - box.top) / box.height) * 2 - 1)
        svg.style.setProperty("--flight-x", `${x * 5}px`)
        svg.style.setProperty("--flight-y", `${-1.6 + y * 1.2}px`)
        svg.style.setProperty("--bank", `${x * 9}deg`)
        svg.classList.add("tracking")
      })
    }
    const reset = () => {
      cancelAnimationFrame(frame)
      svg.classList.remove("tracking")
    }
    link.addEventListener("pointermove", move)
    link.addEventListener("pointerleave", reset)
    motion.addEventListener("change", reset)
    return () => {
      reset()
      link.removeEventListener("pointermove", move)
      link.removeEventListener("pointerleave", reset)
      motion.removeEventListener("change", reset)
    }
  }, [])

  return (
    <Mark ref={ref} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" {...props}>
      <rect width="32" height="32" rx={mark.radius} fill={mark.tile} />
      <g fill="currentColor">
        {mark.posts.map(path => (
          <path key={path} className="post" d={path} />
        ))}
        <g className="arrival">
          <g className="flight">
            <g className="float">
              <path className="beam" d="M16 8.5 11.5 17H20.5Z" fill="white" />
              <path className="bank" d={mark.drone} />
            </g>
          </g>
        </g>
      </g>
      <g fill="none">
        <path className="ridge" d={mark.ridge} pathLength="1" stroke="currentColor" strokeWidth={mark.weight} />
        <path className="highlight" d={mark.ridge} pathLength="1" stroke="white" strokeWidth="1.6" />
        <circle className="echo" cx="16" cy="14.5" r="8" stroke="white" strokeWidth="1.1" />
      </g>
    </Mark>
  )
}

export default LogoMark
