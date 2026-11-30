import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { ArrowUpRight, Sparkles } from "lucide-react"
import { featured, projectAnchor, projects, type Project } from "../data/content"
import PoPreview from "./po-preview/PoPreview"
import { GitHubIcon } from "./ui/icons"
import { Reveal, SectionHeading } from "./ui/motion"
import { EASE, rise, stagger, trackSpotlight } from "./ui/motion-tokens"

// ─── Featured: PO Folder Splitter with its live preview ─────────────────────────

function FeaturedProject() {
  const frame = useRef<HTMLDivElement>(null)
  // The preview window grows into place as it scrolls up the screen.
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "start 35%"] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1])
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0])

  return (
    <Reveal id="featured-project" className="ring-gradient rounded-[28px] bg-surface p-5 sm:p-8 md:p-10">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent-hi ring-1 ring-accent/30">
              <Sparkles size={12} /> New
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-dim">{featured.kicker}</span>
          </div>
          <h3 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">{featured.title}</h3>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">{featured.summary}</p>
          <ul className="mt-7 flex flex-wrap gap-2">
            {featured.stack.map((s) => (
              <li key={s} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
                {s}
              </li>
            ))}
          </ul>
        </div>

        <motion.dl
          variants={stagger(0.1, 0.2)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="grid gap-px self-end overflow-hidden rounded-2xl border border-line bg-line"
        >
          {featured.points.map((p) => (
            <motion.div key={p.label} variants={rise} className="flex items-baseline gap-5 bg-surface px-5 py-5">
              <dt className="w-36 shrink-0 whitespace-nowrap font-mono text-3xl font-semibold tracking-tight text-ink">{p.value}</dt>
              <dd className="text-sm leading-snug text-muted">{p.label}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>

      {/* the live simulation, framed like an app window */}
      <div className="mt-10 [perspective:1600px]">
        <motion.div
          ref={frame}
          style={{ scale, rotateX }}
          className="relative origin-top overflow-hidden rounded-2xl border border-white/10 bg-[#060e1c] shadow-[0_40px_120px_-30px_rgb(43_143_219/0.45)]"
        >
          <div className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <i className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </span>
            <span className="truncate font-mono text-[11px] text-dim">Tools → PO Folder Splitter → Watch a preview</span>
            <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-live sm:flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-live" /> Live simulation
            </span>
          </div>
          <div className="p-3 sm:p-5">
            <PoPreview />
          </div>
        </motion.div>
        <p className="mt-4 text-center text-xs text-dim">
          This replays the tool's built-in preview. Customer, PO and folder names are made up.
        </p>
      </div>
    </Reveal>
  )
}

// ─── Project grid ──────────────────────────────────────────────────────────────

function ProjectCard({ project, wide }: { project: Project; wide?: boolean }) {
  return (
    <motion.article
      id={projectAnchor(project.title)}
      variants={rise}
      onPointerMove={trackSpotlight}
      className={`spotlight group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors duration-500 hover:border-line-strong ${
        wide ? "md:col-span-2 lg:grid lg:grid-cols-[1.4fr_1fr]" : ""
      }`}
    >
      <div className={`relative overflow-hidden bg-surface-2 ${wide ? "aspect-[16/9] lg:aspect-auto lg:min-h-[340px]" : "aspect-[16/10]"}`}>
        <img
          src={project.image}
          alt={`${project.title} screenshot`}
          loading="lazy"
          className={`absolute inset-0 h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05] ${
            project.fit === "icon" ? "object-contain p-14" : project.fit === "contain" ? "object-contain" : "object-cover object-left-top"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface/60 via-transparent to-transparent" aria-hidden="true" />
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{project.title}</h3>
          {project.period && <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{project.period}</span>}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.description}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-muted">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center gap-2 pt-6">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/btn inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg transition-transform duration-300 active:scale-95"
            >
              Visit site
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </a>
          )}
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-medium text-ink transition-colors duration-300 hover:bg-white/5"
            >
              <GitHubIcon size={15} />
              Code
            </a>
          )}
        </div>
      </div>
    </motion.article>
  )
}

const Portfolio = () => (
  <section id="work" className="relative px-6 py-28 md:py-36">
    <div className="mx-auto max-w-6xl">
      <SectionHeading index="01" eyebrow="Selected work" title={<>Things I've <span className="font-serif font-normal italic text-accent-hi">shipped</span></>}>
        Production tools running on an aerospace shop floor, plus the full-stack projects that got me there.
      </SectionHeading>

      <FeaturedProject />

      <motion.div
        variants={stagger(0.08)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ ease: EASE }}
        className="mt-6 grid gap-6 md:grid-cols-2"
      >
        {projects.map((p, i) => (
          <ProjectCard key={p.title} project={p} wide={i === 0} />
        ))}
      </motion.div>
    </div>
  </section>
)

export default Portfolio
