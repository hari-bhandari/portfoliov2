import React, { useEffect, useState } from "react"
import styled from "styled-components"

const Toggle = styled.button`
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: var(--pill);
  border: 1px solid var(--line-strong);
  background: transparent;
  color: var(--text-muted);
  cursor: var(--cursor-link);
  transition:
    color 0.3s var(--ease),
    border-color 0.3s var(--ease);

  &:hover {
    color: var(--text);
    border-color: var(--line-strong);
  }

  svg {
    transition: transform 0.4s var(--ease);
  }
  &[data-theme="light"] svg {
    transform: rotate(180deg);
  }
`

// A half-filled disc: reads as "contrast" in either theme rather than a sun or moon.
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
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 1.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </Toggle>
  )
}

export default ThemeToggle
