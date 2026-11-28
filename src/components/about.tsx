import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Download, GraduationCap, MapPin } from "lucide-react"
import PortfolioProfilePicture from "../images/PortfolioProfilePicture.jpg"
import { education, profile, skills } from "../data/content"
import { Reveal, SectionHeading } from "./ui/motion"
import { rise, stagger } from "./ui/motion-tokens"

const allSkills = Object.values(skills).flat()

const About = () => {
  const photo = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: photo, offset: ["start end", "end start"] })
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"])

  return (
    <section id="about" className="relative overflow-hidden px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="03" eyebrow="About" title={<>A bit about <span className="font-serif font-normal italic text-accent-hi">me</span></>} />

        <div className="grid gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
          <Reveal>
            <div ref={photo} className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-surface">
              <motion.img
                src={PortfolioProfilePicture}
                alt={profile.name}
                style={{ y: imgY, scale: 1.18 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg/90 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-5 bottom-5 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bg/70 px-3 py-1.5 text-ink backdrop-blur">
                  <MapPin size={13} /> {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bg/70 px-3 py-1.5 text-live backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-live" /> Open to roles
                </span>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col">
            <Reveal className="space-y-5 text-lg leading-relaxed text-muted md:text-xl">
              <p>
                <span className="text-ink">I'm {profile.name}</span>, a software engineer in Los Angeles focused on full-stack web apps,
                internal tools and automation. I graduated from UC Riverside in June 2026 with a B.S. in Computer Science with Business
                Applications.
              </p>
              <p>
                At Vinaco Precision Machining I write the shop's internal software and also lead production on the floor, machining
                aerospace parts to ±0.001". Running the machines is where my software's requirements come from.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-8 flex items-start gap-4 rounded-2xl border border-line bg-surface p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent-hi">
                <GraduationCap size={18} />
              </span>
              <div>
                <p className="font-medium text-ink">{education.school}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {education.degree} · Graduated {education.period}
                </p>
              </div>
            </Reveal>

            <motion.div
              variants={stagger(0.08, 0.1)}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4"
            >
              {Object.entries(skills).map(([group, items]) => (
                <motion.div key={group} variants={rise}>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-dim">{group}</p>
                  <ul className="mt-3 space-y-1.5 text-[15px] text-ink/90">
                    {items.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>

            <Reveal delay={0.15} className="mt-10">
              <a
                href={profile.resume}
                download
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-bg transition-all duration-300 hover:shadow-[0_0_40px_rgb(91_155_255/0.35)] active:scale-95"
              >
                <Download size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" />
                Download résumé
              </a>
            </Reveal>
          </div>
        </div>
      </div>

      {/* skills marquee */}
      <div
        className="marquee-wrap mt-24 overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
        aria-hidden="true"
      >
        <div className="marquee flex w-max">
          {[...allSkills, ...allSkills].map((s, i) => (
            <span key={i} className="flex items-center gap-10 pr-10 whitespace-nowrap text-3xl font-semibold tracking-[-0.03em] text-white/15 md:text-5xl">
              {s}
              <span className="text-accent/40">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default About
