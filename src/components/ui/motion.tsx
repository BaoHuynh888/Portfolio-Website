import { motion } from "framer-motion"
import type { ReactNode } from "react"
import { EASE } from "./motion-tokens"


/** Blur-and-rise entrance, played once when the element scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  id,
  as = "div",
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  id?: string
  as?: "div" | "li" | "section" | "article"
}) {
  const M = motion[as]
  return (
    <M
      id={id}
      className={className}
      initial={{ opacity: 0, y, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  )
}


/** Splits text into words that slide up from behind a mask, one after another. */
export function WordReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(" ")
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/** Numbered section heading: "01 / Selected work". */
export function SectionHeading({ index, eyebrow, title, children }: { index: string; eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-12 md:mb-16 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-dim">
          <span className="text-accent">{index}</span> / {eyebrow}
        </p>
        <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]">{title}</h2>
      </Reveal>
      {children && (
        <Reveal delay={0.1} className="max-w-md text-muted text-[15px] leading-relaxed">
          {children}
        </Reveal>
      )}
    </div>
  )
}
