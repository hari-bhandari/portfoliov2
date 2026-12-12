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

/* ---------- At rest and on hover ---------- */

const hover = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-0.7px); }
`
const survey = keyframes`
  0% { transform: translate(0, 0); }
  28% { transform: translate(-3.3px, -0.9px); }
  68% { transform: translate(3.3px, -0.9px); }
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

  .tile,
  .dot,
  .fly,
  .bob,
  .ring {
    transform-box: fill-box;
    transform-origin: center;
  }
  .tile {
    transition: transform 0.55s ${spring};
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
    .ring {
      animation: ${ping} 0.9s var(--ease) 1.35s both;
    }

    /* Hover: the tile leans in, the drone flies a short survey pass and a highlight runs along the ridge. */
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
      .ring {
        animation: ${pingAgain} 0.8s var(--ease) 1s both;
      }
    }
  }
`

const LogoMark = ({ size = 32, ...props }) => {
  const { tile, ink } = logoColors
  return (
    <Mark width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" {...props}>
      <g className="tile">
        <rect width="32" height="32" rx="9" fill={tile} />
        <path className="ink draw a" d="M9.5 23.5V9" pathLength="1" stroke={ink} />
        <path className="ink draw c" d="M22.5 23.5V9" pathLength="1" stroke={ink} />
        <path className="ink ridge draw b" d="M9.5 21.5l6.5-6.8 6.5 6.8" pathLength="1" stroke={ink} />
        <path className="ink ridge scan" d="M9.5 21.5l6.5-6.8 6.5 6.8" pathLength="1" stroke="#fff1e6" />
        <g className="dot">
          <g className="fly">
            <circle className="ring" cx="16" cy="7.9" r="1.9" stroke={ink} />
            <circle className="bob" cx="16" cy="7.9" r="1.9" fill={ink} />
          </g>
        </g>
      </g>
    </Mark>
  )
}

export default LogoMark
