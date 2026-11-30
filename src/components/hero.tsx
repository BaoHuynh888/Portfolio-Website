import { useCallback, useRef, useState } from "react"
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion"
import { ArrowUpRight, FileText, Package } from "lucide-react"
import { profile } from "../data/content"
import CaseOpener from "./case-opener/CaseOpener"
import { caseAudio } from "./case-opener/caseSounds"
import { WordReveal } from "./ui/motion"
import { EASE } from "./ui/motion-tokens"
import SocialLinks from "./socialLinks"

const Hero = () => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  // Content drifts up and fades as the hero scrolls away; the glow sinks slower (parallax).
  const y = useTransform(scrollYProgress, [0, 1], [0, -120])
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 160])

  // A soft light that trails the cursor.
  const mx = useSpring(useMotionValue(50), { stiffness: 60, damping: 20 })
  const my = useSpring(useMotionValue(35), { stiffness: 60, damping: 20 })
  const light = useMotionTemplate`radial-gradient(600px circle at ${mx}% ${my}%, rgb(91 155 255 / 0.14), transparent 65%)`

  const [caseOpen, setCaseOpen] = useState(false)
  const closeCase = useCallback(() => setCaseOpen(false), [])

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width) * 100)
        my.set(((e.clientY - r.top) / r.height) * 100)
      }}
    >
      {/* backdrop */}
      <div className="absolute inset-0 grid-bg" aria-hidden="true" />
      <motion.div className="absolute inset-0" style={{ background: light }} aria-hidden="true" />
      <motion.div
        aria-hidden="true"
        style={{ y: glowY }}
        className="pointer-events-none absolute left-1/2 top-[58%] h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(91_155_255/0.22),transparent)] blur-2xl"
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" aria-hidden="true" />

      <motion.div style={{ y, opacity }} className="relative mx-auto w-full max-w-6xl px-6 pt-28 pb-20">
        <motion.a
          href="#contact"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
          className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.03] py-1.5 pl-2 pr-3.5 text-[13px] text-muted backdrop-blur transition-colors hover:border-line-strong hover:text-ink"
        >
          <span className="flex items-center gap-1.5 rounded-full bg-live/10 px-2 py-0.5 text-[11px] font-medium text-live">
            <span className="h-1.5 w-1.5 rounded-full bg-live" />
            Available
          </span>
          Software engineer · {profile.location}
          <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </motion.a>

        <h1 className="mt-8 max-w-5xl text-[clamp(2.75rem,8.5vw,7.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
          <WordReveal text="I build software" delay={0.45} />
          <br />
          <span className="font-serif font-normal italic tracking-[-0.02em] text-accent-hi">
            <WordReveal text="that does the work." delay={0.65} />
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, ease: EASE, delay: 1.05 }}
          className="mt-8 max-w-xl text-lg leading-relaxed text-muted"
        >
          I'm {profile.name}, a full-stack engineer (B.S. Computer Science, UC Riverside) building production web tools for aerospace
          manufacturing, including RouteWise and a Gemini pipeline that cut ~15 hours a week of paperwork sorting.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.2 }}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <button
            type="button"
            onClick={() => {
              caseAudio.wake() // inside the click, so the browser lets the case play sound
              setCaseOpen(true)
            }}
            aria-haspopup="dialog"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-bg transition-all duration-300 hover:gap-3 hover:shadow-[0_0_40px_rgb(245_197_66/0.4)] active:scale-95"
          >
            <Package size={16} className="transition-transform duration-500 group-hover:-rotate-12" />
            Work and Project Cases
          </button>
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3 text-[15px] font-medium text-ink transition-colors duration-300 hover:bg-white/5"
          >
            <FileText size={16} />
            Résumé
          </a>
          <SocialLinks className="ml-1" />
        </motion.div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-dim">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-4 bg-ink"
            animate={{ y: [-16, 40] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>

      <AnimatePresence>{caseOpen && <CaseOpener onClose={closeCase} />}</AnimatePresence>
    </section>
  )
}

export default Hero
