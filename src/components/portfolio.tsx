"use client"

import { motion } from "framer-motion"
import { Code, ExternalLink } from "lucide-react"
import KeyneticPhotoLight from "../images/KeyneticPhotoLight.png"
import TalkifyPhoto from "../images/TalkifyPhoto.png"
import AirbnbClonePhoto from "../images/AirbnbClonePhoto.png"
import RedditIconPhoto from "../images/RedditIconPhoto.png"
import PersonalPortfolioPhoto2023 from "../images/PersonalPortfolioPhoto2023.png"

// ─── Experience Data ───────────────────────────────────────────────────────────

const experiences = [
  {
    id: 1,
    role: "Manufacturing Technician",
    company: "Contract / On-Call",
    period: "March 2026 – Present",
    bullets: [
      "Learned hands-on operation of core aerospace manufacturing equipment and components across multiple production lines.",
      "Operated and maintained production equipment, diagnosing mechanical and operational issues under time pressure to minimize downtime.",
      "Functioned as a lead technician with first point of contact for complex equipment failures that junior staff escalated, and responsible for training new hires on machinery operation and safety protocols.",
      "Developed systematic troubleshooting approaches that reduced repeat incidents and improved line efficiency.",
      "Adapted quickly between different client sites and production environments, maintaining consistent output quality across varying setups.",
    ],
  },
]

// ─── Project Data ─────────────────────────────────────────────────────────────

const projects = [
  {
    id: 1,
    title: "Keynetic",
    description:
      "A prototype B2C e-commerce web app simulating a storefront for mechanical keyboards. Built to practice full-stack web development.",
    image: KeyneticPhotoLight,
    skills: ["JSX", "React.js", "Node.js", "Vite", "Vercel"],
    codeUrl: "https://github.com/BaoHuynh888/KeyneticWebsite",
    liveUrl: "https://bao-huynh888-keynetic-website.vercel.app",
  },
  {
    id: 2,
    title: "Talkify",
    description:
      "A full-stack real-time chat app featuring user authentication and live messaging. Designed with modern security and scalable backend tools.",
    image: TalkifyPhoto,
    skills: ["TypeScript", "Socket.io", "MongoDB", "React.js", "REST", "JWT", "BCrypt"],
    codeUrl: "https://github.com/wikkiboi/talkify-app",
    liveUrl: null,
  },
  {
    id: 3,
    title: "Airbnb Clone",
    description:
      "A full-stack clone of Airbnb with property listings, bookings, and user authentication. Mimics core features of the original platform.",
    image: AirbnbClonePhoto,
    skills: ["JSX", "MongoDB", "React.js", "Tailwind CSS", "Express.js", "JWT"],
    codeUrl: "https://github.com/BaoHuynh888/Booking-App",
    liveUrl: null,
  },
  {
    id: 4,
    title: "Reddit Web Crawler",
    description:
      "A Python-based crawler that scrapes the r/ucr subreddit, collecting post and comment data for offline analysis and indexing.",
    image: RedditIconPhoto,
    skills: ["Python", "BeautifulSoup", "PRAW", "Flask", "PyLucene"],
    codeUrl: "https://github.com/Bao-Huynh888/CS172-Project",
    liveUrl: null,
  },
  {
    id: 5,
    title: "Personal Portfolio Website 2023",
    description:
      "An early portfolio site built using HTML, CSS, and JavaScript to showcase projects and demonstrate frontend skills.",
    image: PersonalPortfolioPhoto2023,
    skills: ["HTML/CSS", "JavaScript"],
    codeUrl: "https://github.com/BaoHuynh888/Personal-Portfolio",
    liveUrl: null,
  },
]

// ─── Experience Section ────────────────────────────────────────────────────────

const Experience = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 90, damping: 22 },
    },
  }

  return (
    <section id="experience" className="py-20 bg-gray-900">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.h2
          className="text-4xl font-bold mb-12 text-center text-white"
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" as const }}
          viewport={{ once: true }}
        >
          My Experience
        </motion.h2>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex flex-col gap-8"
        >
          {experiences.map((exp) => (
            <motion.div
              key={exp.id}
              variants={itemVariants}
              className="bg-gray-800 rounded-xl border border-gray-700 p-6 md:p-8"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-5">
                <div>
                  <h3 className="text-xl font-bold text-blue-400">{exp.role}</h3>
                  <p className="text-gray-400 text-sm mt-0.5">{exp.company}</p>
                </div>
                <span className="text-gray-500 text-sm font-medium shrink-0">{exp.period}</span>
              </div>

              {/* Divider */}
              <div className="border-t border-gray-700 mb-5" />

              {/* Bullets */}
              <ul className="flex flex-col gap-3">
                {exp.bullets.map((bullet, i) => (
                  <li key={i} className="flex gap-3 text-gray-300 text-sm leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Portfolio Section ─────────────────────────────────────────────────────────

const Portfolio = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2,
        duration: 0.6,
        ease: "easeOut" as const,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 25,
        duration: 0.8,
      },
    },
  }

  return (
    <section id="portfolio" className="py-20 bg-gray-900">
      <div className="container mx-auto px-4">
        <motion.h2
          className="text-4xl font-bold mb-12 text-center text-white"
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" as const }}
          viewport={{ once: true }}
        >
          My Portfolio
        </motion.h2>
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {projects.map((project) => {
            // Cards with a liveUrl are fully clickable; others are not.
            const CardWrapper = project.liveUrl
              ? ({ children }: { children: React.ReactNode }) => (
                  <a
                    href={project.liveUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                    aria-label={`Visit ${project.title}`}
                  >
                    {children}
                  </a>
                )
              : ({ children }: { children: React.ReactNode }) => <>{children}</>

            return (
              <CardWrapper key={project.id}>
                <motion.div
                  variants={itemVariants}
                  whileHover={{
                    y: -5,
                    boxShadow: "0 0 45px 9px rgba(255, 255, 255, 0.15)",
                    transition: { duration: 0.4, ease: "easeOut" },
                  }}
                  whileTap={{ scale: 0.98, transition: { duration: 0.1 } }}
                  className="group bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-gray-600 transition-all duration-400 ease-out relative cursor-pointer will-change-transform h-full"
                >
                  <div className="relative overflow-hidden">
                    <motion.div whileHover={{ scale: 1.0 }} transition={{ duration: 0.6, ease: "easeOut" as const }}>
                      <img
                        src={project.image || "/placeholder.svg"}
                        alt={project.title}
                        width={400}
                        height={300}
                        className="w-full h-48 object-cover transition-transform duration-500 hover:scale-100"
                      />
                    </motion.div>
                  </div>
                  <div className="p-6 pb-16">
                    {/* Title row with live indicator */}
                    <div className="flex items-center gap-2 mb-3">
                      <motion.h3
                        className="text-xl font-bold text-blue-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                      >
                        {project.title}
                      </motion.h3>
                      {project.liveUrl && (
                        <ExternalLink size={14} className="text-blue-400 opacity-60 group-hover:opacity-100 transition-opacity duration-200" />
                      )}
                    </div>

                    <motion.p
                      className="text-gray-300 mb-4 text-sm leading-relaxed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                    >
                      {project.description}
                    </motion.p>

                    {/* Skills */}
                    <motion.div
                      className="flex flex-wrap gap-2 mb-4"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                    >
                      {project.skills.map((skill, index) => (
                        <motion.span
                          key={index}
                          className="px-3 py-1 bg-gray-700 text-gray-300 text-xs font-medium rounded-full hover:bg-gray-600 transition-all duration-300 ease-out"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
                          whileHover={{
                            scale: 1.0,
                            backgroundColor: "rgb(75, 85, 99)",
                            transition: { duration: 0.2 },
                          }}
                        >
                          {skill}
                        </motion.span>
                      ))}
                    </motion.div>

                    <motion.div
                      className="border-t border-gray-700"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.6, duration: 0.4 }}
                      style={{ originX: 0 }}
                    />
                  </div>

                  {project.codeUrl && (
                    <motion.a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      // Stop the click from also triggering the card's liveUrl wrapper
                      onClick={(e) => e.stopPropagation()}
                      whileHover={{
                        scale: 1.0,
                        backgroundColor: "rgb(75, 85, 99)",
                        transition: { duration: 0.3, ease: "easeOut" },
                      }}
                      whileTap={{ scale: 1.0, transition: { duration: 0.1 } }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="absolute bottom-3 left-3 flex items-center gap-2 bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ease-out"
                    >
                      <Code size={16} />
                      Code
                    </motion.a>
                  )}
                </motion.div>
              </CardWrapper>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Combined Export ───────────────────────────────────────────────────────────

const PortfolioPage = () => (
  <>
    <Experience />
    <Portfolio />
  </>
)

export default PortfolioPage