import React, { useEffect, useState } from "react"
import styled from "styled-components"

const Toggle = styled.button`
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: var(--pill);
  border: none;
  background: transparent;
  color: var(--text);
  cursor: var(--cursor-link);
  transition:
    color 0.3s var(--ease),
    background 0.3s var(--ease);

  &:hover {
    color: var(--text);
    background: var(--surface-2);
  }

  svg {
    transition: transform 0.4s var(--ease);
  }
  &:hover svg {
    transform: rotate(24deg);
  }
  .moon,
  :root[data-theme="light"] & .sun {
    display: none;
  }
  :root[data-theme="light"] & .moon {
    display: block;
  }
`

const ThemeToggle = () => {
  const [theme, setTheme] = useState(null)

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme || "dark")
  }, [])

  const next = theme === "light" ? "dark" : "light"
  const toggle = e => {
    const apply = () => {
      document.documentElement.dataset.theme = next
    }
    // Where view transitions exist, the new theme opens out from the button as a growing circle;
    // otherwise it switches straight away.
    const root = document.documentElement
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (document.startViewTransition && !reduced) {
      const box = e.currentTarget.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      root.classList.add("theme-wipe")
      const transition = document.startViewTransition(apply)
      transition.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
            { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
          ),
        )
        .catch(() => {})
      transition.finished.finally(() => root.classList.remove("theme-wipe"))
    } else apply()
    try {
      localStorage.setItem("theme", next)
    } catch (e) {
      // Storage can be unavailable (private mode); the choice still applies for this visit.
    }
    setTheme(next)
  }

  return (
    <Toggle
      type="button"
      onClick={toggle}
      data-theme={theme || undefined}
      aria-label={theme ? `Switch to ${next} theme` : "Switch theme"}
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path className="moon" d="M21 13A9.2 9.2 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z" />
        <g className="sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </g>
      </svg>
    </Toggle>
  )
}

export default ThemeToggle
