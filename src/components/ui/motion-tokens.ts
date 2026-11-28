import type { Variants } from "framer-motion"
import type { PointerEvent } from "react"

/** One easing for the whole site: fast start, long soft landing. */
export const EASE = [0.16, 1, 0.3, 1] as const

/** Parent/child variants for staggered lists. */
export const stagger = (gap = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren } },
})
export const rise: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
}

/** Pointer handler that feeds the .spotlight gradient its position. */
export function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  const s = e.currentTarget.style
  s.setProperty("--mx", `${e.clientX - r.left}px`)
  s.setProperty("--my", `${e.clientY - r.top}px`)
}
