import { experience, featured, projectAnchor, projects, type Project } from "../../data/content"

export type TierKey = "blue" | "purple" | "pink" | "red"

/** Rarity tiers, coloured like a weapon-case drop. `weight` sets how often each shows up on the reel. */
export const TIERS: Record<TierKey, { label: string; color: string; weight: number }> = {
  blue: { label: "Side Project", color: "#4b69ff", weight: 5 },
  purple: { label: "Full-Stack Build", color: "#8847ff", weight: 3.5 },
  pink: { label: "Production Tool", color: "#d32ce6", weight: 2.5 },
  red: { label: "Flagship", color: "#eb4b4b", weight: 1.8 },
}

export type CaseItem = {
  id: string
  title: string
  kicker: string
  description: string
  tier: TierKey
  /** id of the element on the page to scroll to */
  target: string
  image?: string
  fit?: Project["fit"]
  /** drawn instead of an image */
  glyph?: "splitter" | "route"
}

const projectTier: Record<string, TierKey> = {
  Talkify: "purple",
  "Airbnb Clone": "purple",
  "Reddit Crawler": "purple",
  Keynetic: "blue",
  "Portfolio 2023": "blue",
}

const job = experience[0]

export const caseItems: CaseItem[] = [
  {
    id: "po-splitter",
    title: featured.title,
    kicker: featured.kicker,
    description: featured.summary,
    tier: "red",
    target: "featured-project",
    glyph: "splitter",
  },
  {
    id: "routewise",
    title: "RouteWise",
    kicker: job.company.split(" · ")[0],
    description: job.bullets[0],
    tier: "pink",
    target: "experience",
    glyph: "route",
  },
  ...projects.map((p) => ({
    id: projectAnchor(p.title),
    title: p.title,
    kicker: p.period ?? p.stack.slice(0, 2).join(" · "),
    description: p.description,
    tier: projectTier[p.title] ?? "blue",
    target: projectAnchor(p.title),
    image: p.image,
    fit: p.fit,
  })),
]

/** Pick one item, rarer tiers less often. */
export function pickWeighted(items: CaseItem[]): CaseItem {
  const total = items.reduce((s, it) => s + TIERS[it.tier].weight, 0)
  let r = Math.random() * total
  for (const it of items) {
    r -= TIERS[it.tier].weight
    if (r <= 0) return it
  }
  return items[items.length - 1]
}
