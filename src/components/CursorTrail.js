import React from "react"
import styled, { keyframes } from "styled-components"

/**
 * A small ring that trails the pointer, like the drone following its target. It swells over anything
 * you can click, tightens while the button is down and sends out one ping on each click. It is only an
 * ornament: the real cursor is still drawn by the browser, so nothing here can make pointing slower.
 * Mouse only, and not at all when reduced motion is requested.
 */

const ping = keyframes`
  from { opacity: 0.7; transform: scale(1); }
  to { opacity: 0; transform: scale(2.6); }
`

const Follower = styled.div`
  position: fixed;
  z-index: 9998;
  top: 0;
  left: 0;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s var(--ease);
  will-change: transform;

  &[data-on="true"] {
    opacity: 1;
  }

  .ring,
  .ping {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1.5px solid var(--accent);
  }
  .ring {
    opacity: 0.5;
    transform: scale(0.62);
    transition:
      transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1),
      opacity 0.3s var(--ease),
      background-color 0.3s var(--ease);
  }
  &[data-mode="link"] .ring {
    opacity: 0.95;
    transform: scale(1.25);
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  &[data-mode="hide"] .ring {
    opacity: 0;
    transform: scale(0.2);
  }
  &[data-down="true"] .ring {
    transform: scale(0.45);
    transition-duration: 0.12s;
  }
  &[data-mode="link"][data-down="true"] .ring {
    transform: scale(0.95);
  }
  .ping {
    opacity: 0;
  }
  .ping.go {
    animation: ${ping} 0.6s var(--ease) both;
  }
`

const modeFor = el => {
  if (!el || el.nodeType !== 1) return "idle"
  const cursor = getComputedStyle(el).cursor
  if (cursor.includes("c-scan") || cursor.includes("c-open") || cursor.startsWith("text")) return "hide"
  if (cursor.includes("c-link") || cursor.startsWith("help")) return "link"
  return "idle"
}

const CursorTrail = () => {
  const ref = React.useRef(null)
  const pingRef = React.useRef(null)

  React.useEffect(() => {
    const el = ref.current
    if (
      !el ||
      !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
    )
      return

    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let frame = 0
    let started = false
    let checked = 0

    const tick = () => {
      x += (tx - x) * 0.22
      y += (ty - y) * 0.22
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0
    }
    const move = e => {
      if (e.pointerType !== "mouse") return
      tx = e.clientX
      ty = e.clientY
      if (!started) {
        started = true
        x = tx
        y = ty
      }
      el.dataset.on = "true"
      // The cursor under the pointer can change without the pointer entering anything new (the hero
      // terrain does this), so look again a few times a second.
      if (e.timeStamp - checked > 140) {
        checked = e.timeStamp
        el.dataset.mode = modeFor(e.target)
      }
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const over = e => {
      if (e.pointerType === "mouse") el.dataset.mode = modeFor(e.target)
    }
    const down = e => {
      if (e.pointerType !== "mouse") return
      el.dataset.down = "true"
      const p = pingRef.current
      if (p && el.dataset.mode !== "hide") {
        p.classList.remove("go")
        void p.offsetWidth
        p.classList.add("go")
      }
    }
    const up = () => {
      el.dataset.down = "false"
    }
    const out = () => {
      el.dataset.on = "false"
    }

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerover", over, { passive: true })
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    document.documentElement.addEventListener("pointerleave", out)
    window.addEventListener("blur", out)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerover", over)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      document.documentElement.removeEventListener("pointerleave", out)
      window.removeEventListener("blur", out)
    }
  }, [])

  return (
    <Follower ref={ref} aria-hidden="true" data-mode="idle">
      <span className="ping" ref={pingRef} />
      <span className="ring" />
    </Follower>
  )
}

export default CursorTrail
