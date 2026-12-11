import { useEffect, useRef, useState } from "react"

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return reduced
}

/**
 * Reveals every [data-reveal] element on the page as it scrolls into view.
 * One shared IntersectionObserver; re-scans when the route changes.
 */
export const useRevealOnScroll = key => {
  useEffect(() => {
    const root = document.documentElement
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return undefined

    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible")
            io.unobserve(entry.target)
          }
        })
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    )

    document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach(el => {
      // Anything already on screen stays visible, so server-rendered content never flashes out.
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("is-visible")
      } else {
        io.observe(el)
      }
    })
    root.classList.add("js-reveal")
    return () => io.disconnect()
  }, [key])
}

/**
 * Subtle pointer-driven 3D tilt. Writes CSS variables only (no React re-renders),
 * and only on devices with a fine pointer and motion allowed.
 */
export const useTilt = (max = 4) => {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return undefined
    let frame = 0
    let rect = null

    const onEnter = () => {
      rect = el.getBoundingClientRect()
    }
    const onMove = e => {
      if (!rect) rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--rx", `${(0.5 - y) * max}deg`)
        el.style.setProperty("--ry", `${(x - 0.5) * max}deg`)
        el.style.setProperty("--mx", `${x * 100}%`)
        el.style.setProperty("--my", `${y * 100}%`)
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(frame)
      rect = null
      el.style.setProperty("--rx", "0deg")
      el.style.setProperty("--ry", "0deg")
    }
    el.addEventListener("pointerenter", onEnter)
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("pointerenter", onEnter)
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerleave", onLeave)
    }
  }, [max])
  return ref
}

/**
 * True once the element has entered the viewport. Stays true (one-shot) unless `once` is false.
 */
export const useInView = ({ once = true, rootMargin = "0px 0px -10% 0px", threshold = 0.15 } = {}) => {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!("IntersectionObserver" in window)) {
      setInView(true)
      return undefined
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin, threshold])
  return [ref, inView]
}

/**
 * Writes how far an element has travelled through the viewport (0 to 1) into a CSS variable,
 * so a line or fill can follow the scroll without any React re-renders.
 * `start` and `end` are viewport fractions: progress is 0 when the element's top reaches
 * `start` of the viewport height and 1 when its bottom reaches `end`.
 */
export const useScrollProgress = ({ name = "--p", start = 0.8, end = 0.45 } = {}) => {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (prefersReducedMotion()) {
      el.style.setProperty(name, "1")
      return undefined
    }
    let frame = 0
    let active = false
    const update = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const from = vh * start
      const to = vh * end
      const total = rect.height + (from - to)
      const p = Math.min(1, Math.max(0, (from - rect.top) / total))
      el.style.setProperty(name, p.toFixed(4))
    }
    const onScroll = () => {
      if (active && !frame) frame = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting
      if (active) onScroll()
    })
    io.observe(el)
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [name, start, end])
  return ref
}
