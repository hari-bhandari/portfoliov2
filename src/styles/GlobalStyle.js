import { createGlobalStyle } from "styled-components"

const GlobalStyle = createGlobalStyle`
  :root {
    --font-display: "Schibsted Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    --font-sans: "Schibsted Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
    /* Labels and figures use the same face; the name is kept so components need no changes. */
    --font-mono: var(--font-sans);

    --max: 1240px;
    --gutter: clamp(20px, 5vw, 48px);
    --radius: 14px;
    --radius-sm: 8px;
    --pill: 999px;
    --nav-h: clamp(68px, 6.3vw, 90px);

    --ease: cubic-bezier(0.16, 1, 0.3, 1);
    /* Custom cursors, each falling back to the system one. The arrow is a two-tone dart, a small nod to
       the drone; over links its wing turns orange. A survey reticle marks places you choose to inspect,
       and an arrow disc marks the large links that open a page of their own. The ids inside the images
       let CursorTrail tell which one is showing. */
    --cursor-arrow: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' id='c-arrow' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M3 2L25 12.5 13.5 14.5 11 25z' fill='%23fff' stroke='%23fff' stroke-width='4' stroke-linejoin='round'/%3E%3Cpath d='M3 2L25 12.5 13.5 14.5z' fill='%23141412'/%3E%3Cpath d='M3 2L13.5 14.5 11 25z' fill='%23ff5a1f'/%3E%3C/svg%3E") 3 2, default;
    --cursor-link: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' id='c-link' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M3 2L25 12.5 13.5 14.5 11 25z' fill='%23fff' stroke='%23fff' stroke-width='4' stroke-linejoin='round'/%3E%3Cpath d='M3 2L25 12.5 13.5 14.5z' fill='%23ff5a1f'/%3E%3Cpath d='M3 2L13.5 14.5 11 25z' fill='%23141412'/%3E%3C/svg%3E") 3 2, pointer;
    --cursor-scan: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' id='c-scan' width='32' height='32' viewBox='0 0 32 32'%3E%3Cg fill='none' stroke-linecap='round'%3E%3Ccircle cx='16' cy='16' r='9.5' stroke='%23fff' stroke-width='4.2'/%3E%3Cpath d='M16 2.5v6M16 23.5v6M2.5 16h6M23.500 16h6' stroke='%23fff' stroke-width='4.2'/%3E%3Ccircle cx='16' cy='16' r='9.5' stroke='%23141412' stroke-width='1.8'/%3E%3Cpath d='M16 2.5v6M16 23.5v6M2.5 16h6M23.500 16h6' stroke='%23141412' stroke-width='1.8'/%3E%3C/g%3E%3Ccircle cx='16' cy='16' r='3' fill='%23ff5a1f' stroke='%23fff' stroke-width='1.2'/%3E%3C/svg%3E") 16 16, crosshair;
    --cursor-open: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' id='c-open' width='32' height='32' viewBox='0 0 36 36'%3E%3Ccircle cx='18' cy='18' r='16' fill='%23ff5a1f' stroke='%23fff' stroke-width='2'/%3E%3Cpath d='M11.5 18h12.500M19 12.500l5.500 5.500-5.500 5.500' fill='none' stroke='%23141412' stroke-width='2.6' stroke-linecap='square' stroke-linejoin='miter'/%3E%3C/svg%3E") 16 16, pointer;
    --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  }

  /* Dark: a cool near-black, read at a desk in the evening. */
  :root,
  :root[data-theme="dark"] {
    color-scheme: dark;
    --bg: #0e1012;
    --bg-soft: #14171a;
    --surface: #15181b;
    --surface-2: #1c2024;
    --line: rgba(232, 236, 240, 0.1);
    --line-strong: rgba(232, 236, 240, 0.22);
    --text: #eef0f2;
    --text-muted: #a4abb3;
    --text-faint: #949ca5;
    --accent: #ff6a2b;
    --accent-2: #ff6a2b;
    --accent-soft: rgba(255, 106, 43, 0.14);
    --accent-ink: #ff8a57;
    --on-accent: #14100d;
    --live: #6fd49a;
    --building: #e8c45c;
    --signal: #8fb8e8;
    --signal-soft: rgba(143, 184, 232, 0.13);
    --warn: #e8c45c;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    --shadow-lift: 0 18px 40px -18px rgba(0, 0, 0, 0.7);
  }

  /* Light: plain white paper and near-black ink, for daylight. */
  :root[data-theme="light"] {
    color-scheme: light;
    --bg: #ffffff;
    --bg-soft: #f5f6f7;
    --surface: #ffffff;
    --surface-2: #f1f3f4;
    --line: rgba(16, 20, 24, 0.1);
    --line-strong: rgba(16, 20, 24, 0.2);
    --text: #101418;
    --text-muted: #4d555e;
    --text-faint: #626a73;
    --accent: #e4480c;
    --accent-2: #e4480c;
    --accent-soft: rgba(228, 72, 12, 0.08);
    --accent-ink: #b83a08;
    --on-accent: #ffffff;
    --live: #1f7350;
    --building: #7d5c0d;
    --signal: #2c5f97;
    --signal-soft: rgba(44, 95, 151, 0.1);
    --warn: #7d5c0d;
    --shadow: 0 1px 2px rgba(16, 20, 24, 0.06);
    --shadow-lift: 0 18px 40px -20px rgba(16, 20, 24, 0.28);
  }

  /* Older names some components still read. */
  :root {
    --grad: linear-gradient(var(--accent), var(--accent));
    --grad-btn: linear-gradient(var(--text), var(--text));
    --glow: transparent;
    --aurora-1: transparent;
    --aurora-2: transparent;
    --aurora-3: transparent;
    --glass: var(--surface);
    --card: linear-gradient(transparent, transparent);
    --grain: 0;
  }

  *, *::before, *::after { box-sizing: border-box; }

  html {
    overflow-x: clip;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    scroll-padding-top: calc(var(--nav-h) + 24px);
  }

  @media (prefers-reduced-motion: no-preference) {
    html { scroll-behavior: smooth; }
  }

  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-sans);
    font-size: 17px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
    transition: background-color 0.4s var(--ease), color 0.4s var(--ease);
  }

  .grad {
    color: var(--accent-ink);
  }

  h1, h2, h3, h4 {
    margin: 0;
    font-weight: 600;
    color: var(--text);
    text-wrap: balance;
  }

  h1, h2 {
    font-family: var(--font-display);
    letter-spacing: -0.035em;
    line-height: 1.04;
  }

  h3, h4 {
    font-family: var(--font-sans);
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.3;
  }

  p { margin: 0; text-wrap: pretty; }

  a { color: inherit; text-decoration: none; }

  ul, ol { margin: 0; padding: 0; }

  img, svg, canvas { display: block; max-width: 100%; }

  button { font: inherit; }

  html { cursor: var(--cursor-arrow); }
  a, button, summary, select, label[for], [role="button"] { cursor: var(--cursor-link); }
  button:disabled { cursor: var(--cursor-arrow); }

  ::selection { background: var(--accent); color: var(--on-accent); }

  html { scrollbar-color: var(--line-strong) transparent; caret-color: var(--accent); }

  :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
    border-radius: 4px;
  }

  .visually-hidden {
    position: absolute !important;
    width: 1px; height: 1px;
    margin: -1px; padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  /* Scroll reveal: content is visible by default and only hidden once JS has confirmed it can animate it.
     Offsets stay small so a reveal reads as a fade, never a slide. */
  .js-reveal [data-reveal] {
    opacity: 0;
    transform: translate3d(0, 18px, 0);
    filter: blur(6px);
    transition:
      opacity 0.8s var(--ease) calc(var(--i, 0) * 70ms),
      transform 0.9s var(--ease) calc(var(--i, 0) * 70ms),
      clip-path 0.9s var(--ease) calc(var(--i, 0) * 70ms),
      filter 0.8s var(--ease) calc(var(--i, 0) * 70ms);
  }
  .js-reveal [data-reveal="fade"] { transform: none; }
  .js-reveal [data-reveal="scale"] { transform: scale(0.965); }
  .js-reveal [data-reveal="left"] { transform: translate3d(-18px, 0, 0); }
  .js-reveal [data-reveal="right"] { transform: translate3d(18px, 0, 0); }
  .js-reveal [data-reveal="blur"] { transform: none; filter: blur(10px); }
  .js-reveal [data-reveal="wipe"] { opacity: 1; transform: none; clip-path: inset(0 100% 0 0); }
  .js-reveal [data-reveal].is-visible {
    opacity: 1;
    transform: none;
    filter: none;
  }
  /* Only the wipe keeps a clip path: on anything else it would cut off card shadows. */
  .js-reveal [data-reveal="wipe"].is-visible { clip-path: inset(0 0 0 0); }

  /* Each route fades up once; exits are instant so navigation never feels held back. */
  @keyframes page-in {
    from { opacity: 0; transform: translate3d(0, 12px, 0); filter: blur(8px); }
    to { opacity: 1; transform: none; filter: none; }
  }
  @keyframes draw-rule { from { transform: scaleX(0); } }
  @keyframes ridge-in { from { opacity: 0; translate: 0 24px; } }
  main[data-route]:not(:has(#hero-title)) { animation: page-in 0.5s var(--ease) backwards; }

  /* Cross-fade between themes where the browser supports view transitions. */
  ::view-transition-old(root),
  ::view-transition-new(root) { animation-duration: 0.45s; }
  /* The theme switch draws its own circular wipe, so the default cross-fade steps aside. */
  .theme-wipe::view-transition-old(root),
  .theme-wipe::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
  .theme-wipe::view-transition-old(root) { z-index: 0; }
  .theme-wipe::view-transition-new(root) { z-index: 1; }
  /* Colours change at once under the wipe; easing them as well would smear its edge. */
  .theme-wipe, .theme-wipe *, .theme-wipe *::before, .theme-wipe *::after { transition: none !important; }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-delay: 0ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0ms !important;
    }
    .js-reveal [data-reveal] { opacity: 1; transform: none; filter: none; clip-path: none; }
    main[data-route] { animation: none; }
  }
`

export default GlobalStyle
