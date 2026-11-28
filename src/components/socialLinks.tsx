import { socials } from "../data/content"
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./ui/icons"

const socialIcon = { github: GitHubIcon, linkedin: LinkedInIcon, instagram: InstagramIcon }

const SocialLinks = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-1 ${className}`}>
    {socials.map(({ label, href, icon }) => {
      const Icon = socialIcon[icon]
      return (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="grid h-11 w-11 place-items-center rounded-full text-muted transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/5 hover:text-ink"
        >
          <Icon size={18} />
        </a>
      )
    })}
  </div>
)

export default SocialLinks
