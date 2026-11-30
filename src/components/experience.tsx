import { useRef } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { education, experience } from "../data/content"
import { Reveal, SectionHeading } from "./ui/motion"
import { rise, stagger } from "./ui/motion-tokens"

type Entry = { role: string; org: string; period: string; bullets: string[]; current?: boolean }

const entries: Entry[] = [
  ...experience.map((e, i) => ({ role: e.role, org: e.company, period: e.period, bullets: e.bullets, current: i === 0 })),
  { role: education.degree, org: education.school, period: education.period, bullets: [education.note] },
]

const Experience = () => {
  const list = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 60%"] })
  const draw = useSpring(scrollYProgress, { stiffness: 90, damping: 28 })

  return (
    <section id="experience" className="relative px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02" eyebrow="Experience" title={<>Where I've <span className="font-serif font-normal italic text-accent-hi">been</span></>}>
          I build the shop's software and run the machines it's built for, so the requirements come straight from the floor.
        </SectionHeading>

        <ol ref={list} className="relative ml-2 md:ml-[calc(25%+1rem)]">
          {/* track + the part that draws in as you scroll */}
          <span className="absolute left-0 top-2 bottom-2 w-px bg-line" aria-hidden="true" />
          <motion.span
            className="absolute left-0 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-accent to-live"
            style={{ scaleY: draw }}
            aria-hidden="true"
          />

          {entries.map((e) => (
            <li key={e.role} id={e.current ? "current-job" : undefined} className="relative rounded-2xl pb-16 pl-8 last:pb-0 md:pl-12">
              <span
                className={`absolute -left-[5px] top-2 h-[11px] w-[11px] rounded-full border-2 border-bg ${e.current ? "bg-live shadow-[0_0_0_4px_rgb(76_195_138/0.18)]" : "bg-accent"}`}
                aria-hidden="true"
              />
              <Reveal className="md:absolute md:left-[calc(-33.333%-1.25rem)] md:top-1 md:w-[calc(33.333%-1rem)] md:text-right">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-dim">{e.period}</p>
              </Reveal>
              <Reveal delay={0.05}>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] md:mt-0 md:text-2xl">{e.role}</h3>
                <p className="mt-1 text-sm text-accent-hi">{e.org}</p>
              </Reveal>
              <motion.ul
                variants={stagger(0.06, 0.1)}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                className="mt-5 flex max-w-2xl flex-col gap-3"
              >
                {e.bullets.map((b) => (
                  <motion.li key={b} variants={rise} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                    <span className="mt-[0.6em] h-1 w-3 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
                    {b}
                  </motion.li>
                ))}
              </motion.ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Experience
