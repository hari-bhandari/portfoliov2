import React from "react"

// Brand colours are fixed so the mark looks the same in both themes, the favicon and the Open Graph image.
export const logoColors = { tile: "#ff5a1f", ink: "#141412" }

/**
 * The mark: an "H" whose crossbar is a ridge line, with a survey point above the summit, on a flat
 * signal-orange square. It nods to the terrain the research is about, and stays legible down to
 * favicon size. `scripts/make-assets.mjs` builds the favicon from `logoSvgBody`, so keep the artwork there.
 */
export const logoSvgBody = ({ tile, ink } = logoColors) => `
  <rect width="32" height="32" rx="8" fill="${tile}"/>
  <path d="M9.5 8.5v15M22.5 8.5v15M9.5 21l6.500-6.800 6.500 6.800" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="square" stroke-linejoin="miter"/>
  <rect x="14.300" y="6.500" width="3.400" height="3.400" fill="${ink}"/>`

const LogoMark = ({ size = 32, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    aria-hidden="true"
    focusable="false"
    dangerouslySetInnerHTML={{ __html: logoSvgBody() }}
    {...props}
  />
)

export default LogoMark
