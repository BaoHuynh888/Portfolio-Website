import KeyneticPhotoLight from "../images/KeyneticPhotoLight.png"
import TalkifyPhoto from "../images/TalkifyPhoto.png"
import AirbnbClonePhoto from "../images/AirbnbClonePhoto.png"
import RedditIconPhoto from "../images/RedditIconPhoto.png"
import PersonalPortfolioPhoto2023 from "../images/PersonalPortfolioPhoto2023.png"

export const profile = {
  name: "Bao Huynh",
  role: "Software Engineer",
  headline: "Full-Stack, Internal Tools & Automation",
  location: "Los Angeles, CA",
  email: "baohuynh888@gmail.com",
  resume: "/Resume.pdf",
  available: true,
}

export const socials = [
  { label: "GitHub", href: "https://github.com/BaoHuynh888", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/bao-huynh-18a4362b0", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/_baowow._/", icon: "instagram" },
] as const

export const nav = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
]

export const featured = {
  title: "PO Folder Splitter",
  kicker: "Internal tool · Vinaco Precision Machining",
  summary:
    "An unattended pipeline that takes a stack of scanned shop paperwork, uses the Gemini API to split it into per-document PDFs, and files each one in a PO-organized Google Shared Drive. Low-confidence splits go to a review queue instead of being filed blind.",
  points: [
    { value: "~15 hrs", label: "of manual paperwork sorting eliminated every week" },
    { value: "10", label: "document types classified (POs, certs, NCRs…)" },
    { value: "4", label: "fields read from every packet: customer, PO, line, part" },
  ],
  stack: ["React", "TypeScript", "Gemini API", "Google Drive API", "pdf.js", "pdf-lib", "Vite"],
}

export type Project = {
  title: string
  description: string
  image: string
  stack: string[]
  period?: string
  codeUrl?: string
  liveUrl?: string
  /** "contain": show the whole screenshot; "icon": a padded logo. Default crops to fill. */
  fit?: "contain" | "icon"
}

/** The page anchor for a project card, e.g. "Airbnb Clone" → "project-airbnb-clone". */
export const projectAnchor = (title: string) =>
  "project-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const projects: Project[] = [
  {
    title: "Talkify",
    description:
      "A real-time, Discord-style chat app with live presence indicators and instant message broadcast. A Socket.io server handles presence and broadcast, accounts are secured with JWT and Bcrypt, and routes are protected by role.",
    image: TalkifyPhoto,
    fit: "contain",
    stack: ["React", "TypeScript", "Express", "MongoDB", "Socket.io"],
    period: "Jan – Mar 2025",
    codeUrl: "https://github.com/wikkiboi/talkify-app",
  },
  {
    title: "Airbnb Clone",
    description:
      "A full-stack rental marketplace with reusable React components and a JWT-protected Express REST API. Google Maps shows listing locations, tuned to cut API requests and memory use by 20%.",
    image: AirbnbClonePhoto,
    stack: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    period: "Jul – Sep 2024",
    codeUrl: "https://github.com/BaoHuynh888/Booking-App",
  },
  {
    title: "Reddit Crawler",
    description:
      "A search engine over r/ucr: PRAW and BeautifulSoup ingest posts, PyLucene indexes them, and Flask serves ranked results. Index and term-frequency tuning made search 90% faster and 50% more relevant.",
    image: RedditIconPhoto,
    fit: "icon",
    stack: ["Python", "Flask", "BeautifulSoup", "PRAW", "PyLucene"],
    period: "Mar – Jun 2024",
    codeUrl: "https://github.com/Bao-Huynh888/CS172-Project",
  },
  {
    title: "Keynetic",
    description:
      "A prototype B2C storefront for mechanical keyboards, built end to end to practice full-stack web development.",
    image: KeyneticPhotoLight,
    stack: ["React", "Node.js", "Vite", "Vercel"],
    codeUrl: "https://github.com/BaoHuynh888/KeyneticWebsite",
    liveUrl: "https://bao-huynh888-keynetic-website.vercel.app",
  },
  {
    title: "Portfolio 2023",
    description: "My first portfolio site, hand-written in HTML, CSS and JavaScript.",
    image: PersonalPortfolioPhoto2023,
    stack: ["HTML/CSS", "JavaScript"],
    codeUrl: "https://github.com/BaoHuynh888/Personal-Portfolio",
  },
]

export const experience = [
  {
    role: "Software Developer (Internal Tools) · Lead Manufacturing Technician (Contract)",
    company: "Vinaco Precision Machining · Chatsworth, CA",
    period: "Mar 2026 — Present",
    bullets: [
      "Architected RouteWise, a full-stack web app (Express, PostgreSQL, JWT) that puts process travelers for 100+ aircraft components on one searchable screen, built on JobBOSS routing data, used daily by all 5 technicians and leads.",
      "Built an unattended pipeline that uses the Gemini API to split scanned paperwork stacks into per-document PDFs and file them in a PO-organized Google Shared Drive, eliminating ~15 hrs/week of manual sorting, with a review queue for low-confidence splits.",
      "Built lot-level cert traceability on a Kanban job board, linking material, process and hardware certs to each part to speed Certificate of Conformance (CofC) preparation, a task technicians spend ~20 minutes on.",
      "Designed an interactive cycle-time calculator with toggleable, drag-to-reorder process steps, cutting job-time estimates from ~5 minutes of manual math to ~4 seconds.",
      "Implemented role-based access control (RBAC) with JWT and protected Express REST routes, so operators, leads and quality each see only their own views and actions.",
      "Led production of precision aerospace housings and motor shafts to ±0.001\" tolerances in an AS9100 environment, which shaped RouteWise's traveler and cert workflows.",
    ],
  },
]

export const education = {
  degree: "B.S. Computer Science with Business Applications",
  school: "University of California, Riverside",
  period: "Jun 2026",
  note: "Marlan and Rosemary Bourns College of Engineering.",
}

export const skills = {
  Languages: ["TypeScript", "JavaScript", "Python", "SQL", "C/C++", "HTML5", "CSS3"],
  "Frameworks & libraries": ["React", "Next.js", "Node.js", "Express", "Flask", "Tailwind CSS", "Socket.io"],
  "Data & APIs": ["PostgreSQL", "MongoDB", "REST", "GraphQL", "JWT / RBAC", "Gemini API", "Google Drive API", "JobBOSS"],
  Tools: ["Git", "Docker", "Postman", "Vercel", "CI/CD"],
}
