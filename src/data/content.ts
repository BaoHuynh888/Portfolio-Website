import KeyneticPhotoLight from "../images/KeyneticPhotoLight.png"
import TalkifyPhoto from "../images/TalkifyPhoto.png"
import AirbnbClonePhoto from "../images/AirbnbClonePhoto.png"
import RedditIconPhoto from "../images/RedditIconPhoto.png"
import PersonalPortfolioPhoto2023 from "../images/PersonalPortfolioPhoto2023.png"

export const profile = {
  name: "Bao Huynh",
  role: "Software Engineer",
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
  kicker: "Internal tool · Nov 2026",
  summary:
    "A machine shop receives each purchase order as one long scanned packet. This tool reads it with Gemini, finds the customer, PO, line and part numbers, splits the scan into one named PDF per document type, and files every PDF into the right Google Drive folder.",
  points: [
    { value: "18 → 8", label: "scanned pages to filed PDFs, in one pass" },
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
  codeUrl?: string
  liveUrl?: string
  /** Show the whole image (logos/icons) instead of cropping it. */
  contain?: boolean
}

export const projects: Project[] = [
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
    title: "Talkify",
    description:
      "A real-time chat app with authentication and live messaging, built on a secure, scalable backend.",
    image: TalkifyPhoto,
    stack: ["TypeScript", "Socket.io", "MongoDB", "React", "JWT"],
    codeUrl: "https://github.com/wikkiboi/talkify-app",
  },
  {
    title: "Airbnb Clone",
    description: "Property listings, bookings and user accounts: the core features of Airbnb, rebuilt full stack.",
    image: AirbnbClonePhoto,
    stack: ["React", "Express", "MongoDB", "Tailwind", "JWT"],
    codeUrl: "https://github.com/BaoHuynh888/Booking-App",
  },
  {
    title: "Reddit Web Crawler",
    description:
      "A Python crawler for r/ucr that collects posts and comments, then indexes them for offline search.",
    image: RedditIconPhoto,
    contain: true,
    stack: ["Python", "BeautifulSoup", "PRAW", "Flask", "PyLucene"],
    codeUrl: "https://github.com/Bao-Huynh888/CS172-Project",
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
    role: "Manufacturing Technician",
    company: "Contract / On-Call",
    period: "Mar 2026 — Present",
    bullets: [
      "Operate and maintain core aerospace manufacturing equipment across multiple production lines.",
      "Diagnose mechanical and operational issues under time pressure to keep downtime low.",
      "Act as lead technician: the first call for escalated equipment failures, and the trainer for new hires on machinery and safety.",
      "Developed systematic troubleshooting approaches that cut repeat incidents and improved line efficiency.",
      "Move between client sites and production setups while keeping output quality consistent.",
    ],
  },
]

export const education = {
  degree: "B.S. Computer Science with Business Applications",
  school: "University of California, Riverside",
  period: "2021 — 2025",
  note: "Bourns College of Engineering, with a focus on information systems and marketing.",
}

export const skills = {
  Languages: ["TypeScript", "JavaScript", "Python", "C/C++", "HTML/CSS"],
  "Frameworks & libraries": ["React", "Node.js", "Express", "Tailwind CSS", "Socket.io", "Flask", "BeautifulSoup", "PyLucene"],
  "Data & tools": ["MongoDB", "REST APIs", "JWT / BCrypt", "Git & GitHub", "Postman", "Vercel"],
}
