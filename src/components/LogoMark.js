import React from "react"
import styled, { keyframes } from "styled-components"

// Brand colours are fixed so the mark looks the same in both themes, the favicon and the Open Graph image.
export const logoColors = { tile: "#ff5a1f", ink: "#141412" }

/**
 * The mark: an "H" whose crossbar is a ridge line, with a survey drone above the summit, on a flat
 * signal-orange tile. It nods to the terrain the research is about, and stays legible down to favicon
 * size. `scripts/make-assets.mjs` builds the favicon from `logoSvgBody`, so keep the still artwork there
 * and keep the animated version below in step with it.
 */
export const logoSvgBody = ({ tile, ink } = logoColors) => `
  <rect width="32" height="32" rx="9" fill="${tile}"/>
  <path d="M9.500 21.500l6.500-6.800 6.500 6.800" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter"/>
  <path d="M9.500 9v14.500M22.500 9v14.500" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="square"/>
  <circle cx="16" cy="7.900" r="1.900" fill="${ink}"/>`

const spring = "cubic-bezier(0.34, 1.56, 0.64, 1)"

/* ---------- Arrival: the tile lands, the H is drawn, the drone drops in and pings once ---------- */

const land = keyframes`
  from { opacity: 0; transform: scale(0.5) rotate(-14deg); }
  to { opacity: 1; transform: none; }
`
const drawIn = keyframes`
  0% { opacity: 0; stroke-dashoffset: 1; }
  1% { opacity: 1; }
  100% { opacity: 1; stroke-dashoffset: 0; }
`
const drop = keyframes`
  from { opacity: 0; transform: translateY(-9px) scale(0.4); }
  to { opacity: 1; transform: none; }
`
const ping = keyframes`
  0% { opacity: 0.7; transform: scale(1); }
  100% { opacity: 0; transform: scale(3.6); }
`
/* Same ping under a second name, so it restarts on each hover. */
const pingAgain = keyframes`
  0% { opacity: 0.7; transform: scale(1); }
  100% { opacity: 0; transform: scale(3.6); }
`

/* ---------- At rest: the drone holds position, and every so often pings and the ridge glints ---------- */

const hover = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-0.7px); }
`
const idlePing = keyframes`
  0% { opacity: 0.6; transform: scale(1); }
  11% { opacity: 0; transform: scale(3.6); }
  100% { opacity: 0; transform: scale(3.6); }
`
const idleGlint = keyframes`
  0% { opacity: 0; stroke-dashoffset: 0.16; }
  1.5% { opacity: 0.9; }
  7% { opacity: 0.9; }
  9% { opacity: 0; stroke-dashoffset: -1; }
  100% { opacity: 0; stroke-dashoffset: -1; }
`

/* ---------- Hover without a mouse to follow (keyboard focus, no JS): a scripted survey pass ---------- */

const survey = keyframes`
  0% { transform: translate(0, 0); }
  28% { transform: translate(-2.8px, -0.9px); }
  68% { transform: translate(2.8px, -0.9px); }
  100% { transform: translate(0, 0); }
`
const scan = keyframes`
  0% { opacity: 0; stroke-dashoffset: 0.16; }
  12% { opacity: 1; }
  70% { opacity: 1; }
  86% { opacity: 0; }
  100% { opacity: 0; stroke-dashoffset: -1; }
`

const Mark = styled.svg`
  display: block;
  flex: none;
  overflow: visible;
  transition: transform 0.7s ${spring};

  .tile,
  .glyph,
  .dot,
  .fly,
  .bob,
  .ring,
  .sheen {
    transform-box: fill-box;
    transform-origin: center;
  }
  .tile {
    transition: transform 0.55s ${spring};
  }
  .glyph,
  .fly {
    transition: transform 0.6s ${spring};
  }
  .ink {
    fill: none;
    stroke-width: 3.2;
    stroke-linecap: square;
    stroke-linejoin: miter;
  }
  .ridge {
    stroke-linecap: butt;
  }
  .scan {
    opacity: 0;
    stroke-dasharray: 0.16 1;
    stroke-dashoffset: 0.16;
  }
  .ring {
    fill: none;
    stroke-width: 1.25px;
    vector-effect: non-scaling-stroke;
    opacity: 0;
  }
  .sheen {
    opacity: 0;
    transition:
      opacity 0.4s var(--ease),
      transform 0.6s ${spring};
  }

  @media (prefers-reduced-motion: no-preference) {
    .tile {
      /* backwards only, so the hover tilt is free once the tile has landed */
      animation: ${land} 0.7s ${spring} backwards;
    }
    .draw {
      stroke-dasharray: 1;
      animation: ${drawIn} 0.55s var(--ease) both;
    }
    .draw.a {
      animation-delay: 0.3s;
    }
    .draw.b {
      animation-delay: 0.5s;
      animation-duration: 0.6s;
    }
    .draw.c {
      animation-delay: 0.42s;
    }
    .dot {
      animation: ${drop} 0.6s ${spring} 0.95s both;
    }
    .bob {
      animation: ${hover} 3.6s ease-in-out 1.8s infinite;
    }
    .ring.first {
      animation: ${ping} 0.9s var(--ease) 1.35s both;
    }
    .ring.again {
      animation: ${idlePing} 9s var(--ease) 7s infinite;
    }
    .scan {
      animation: ${idleGlint} 9s linear 7.5s infinite;
    }

    /* Hover or focus with nothing to follow: the tile leans in and the drone flies a short pass. */
    a:hover &,
    a:focus-visible &,
    &:hover {
      .tile {
        transform: rotate(-7deg) scale(1.07);
      }
      .fly {
        animation: ${survey} 1.1s cubic-bezier(0.45, 0, 0.25, 1) both;
      }
      .scan {
        animation: ${scan} 0.9s var(--ease) 0.1s both;
      }
      .ring.again {
        animation: ${pingAgain} 0.8s var(--ease) 1s both;
      }
    }

    /* With a mouse: the tile tilts in 3D towards the pointer, light slides across it, the letterform
       shifts a little for depth, and the drone flies to wherever the pointer is. */
    &&.live {
      transform: perspective(220px) rotateX(calc(var(--py, 0) * -18deg)) rotateY(calc(var(--px, 0) * 18deg)) scale(1.12);
      transition: transform 0.18s ease-out;

      .tile {
        transform: none;
      }
      .glyph {
        transform: translate(calc(var(--px, 0) * 0.7px), calc(var(--py, 0) * 0.7px));
        transition: transform 0.18s ease-out;
      }
      .fly {
        animation: none;
        transform: translate(calc(var(--px, 0) * 2.8px), calc(-0.7px + var(--py, 0) * 0.7px));
        transition: transform 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.2);
      }
      .sheen {
        opacity: 0.5;
        transform: translate(calc(var(--px, 0) * 11px), calc(var(--py, 0) * 11px));
        transition:
          opacity 0.3s var(--ease),
          transform 0.18s ease-out;
      }
      .ring.again {
        animation: ${pingAgain} 0.8s var(--ease) 0.15s both;
      }
    }

    /* Press: the tile gives, then springs back. */
    a:active && .tile,
    &&:active .tile {
      transform: scale(0.88);
      transition-duration: 0.12s;
    }
  }
`

const clamp = v => Math.max(-1, Math.min(1, v))

const LogoMark = ({ size = 32, ...props }) => {
  const { tile, ink } = logoColors
  const ref = React.useRef(null)
  const uid = React.useId().replace(/:/g, "")

  // Follow the mouse across the whole link the mark sits in, so the drone also looks towards the name.
  React.useEffect(() => {
    const svg = ref.current
    if (!svg || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return
    const host = svg.closest("a") || svg
    let frame = 0
    const move = e => {
      if (e.pointerType && e.pointerType !== "mouse") return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const r = svg.getBoundingClientRect()
        svg.style.setProperty("--px", clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 1.4)).toFixed(3))
        svg.style.setProperty("--py", clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)).toFixed(3))
        svg.classList.add("live")
      })
    }
    const leave = () => {
      cancelAnimationFrame(frame)
      svg.classList.remove("live")
      svg.style.setProperty("--px", 0)
      svg.style.setProperty("--py", 0)
    }
    host.addEventListener("pointermove", move)
    host.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener("pointermove", move)
      host.removeEventListener("pointerleave", leave)
    }
  }, [])

  return (
    <Mark ref={ref} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" {...props}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <rect width="32" height="32" rx="9" />
        </clipPath>
        <radialGradient id={`${uid}-sheen`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="tile">
        <rect width="32" height="32" rx="9" fill={tile} />
        <g clipPath={`url(#${uid}-clip)`}>
          <circle className="sheen" cx="16" cy="16" r="15" fill={`url(#${uid}-sheen)`} />
        </g>
        <g className="glyph">
          <path className="ink draw a" d="M9.5 23.5V9" pathLength="1" stroke={ink} />
          <path className="ink draw c" d="M22.5 23.5V9" pathLength="1" stroke={ink} />
          <path className="ink ridge draw b" d="M9.5 21.5l6.5-6.8 6.5 6.8" pathLength="1" stroke={ink} />
          <path className="ink ridge scan" d="M9.5 21.5l6.5-6.8 6.5 6.8" pathLength="1" stroke="#fff1e6" />
          <g className="dot">
            <g className="fly">
              <circle className="ring first" cx="16" cy="7.9" r="1.9" stroke={ink} />
              <circle className="ring again" cx="16" cy="7.9" r="1.9" stroke={ink} />
              <circle className="bob" cx="16" cy="7.9" r="1.9" fill={ink} />
            </g>
          </g>
        </g>
      </g>
    </Mark>
  )
}

export default LogoMark
