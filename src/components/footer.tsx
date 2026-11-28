import { ArrowUp } from "lucide-react"
import { nav, profile } from "../data/content"
import SocialLinks from "./socialLinks"

const Footer = () => (
  <footer className="border-t border-line px-6 pt-16 pb-10">
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[clamp(3rem,10vw,8rem)] font-semibold leading-[0.85] tracking-[-0.06em] text-white/[0.08]">{profile.name}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="mt-10 flex flex-col-reverse items-start gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dim">© 2025–{new Date().getFullYear()} {profile.name}</p>
        <div className="flex items-center gap-2">
          <SocialLinks />
          <a
            href="#top"
            aria-label="Back to top"
            className="ml-2 grid h-11 w-11 place-items-center rounded-full border border-line text-muted transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:text-ink"
          >
            <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </div>
  </footer>
)

export default Footer
