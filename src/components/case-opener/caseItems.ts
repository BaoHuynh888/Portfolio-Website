import { experience, featured, projectAnchor, projects, type Project } from "../../data/content"

export type TierKey = "green" | "blue" | "purple" | "gold"

/** Rarity tiers, from most to least common. `weight` sets how often each shows up on the reel. */
export const TIERS: Record<TierKey, { label: string; color: string; weight: number }> = {
  green: { label: "Uncommon", color: "#5fb85a", weight: 6 },
  blue: { label: "Rare", color: "#4b69ff", weight: 4.5 },
  purple: { label: "Epic", color: "#8847ff", weight: 3 },
  gold: { label: "Legendary", color: "#e4ae39", weight: 1.5 },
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
  /** a short handwritten aside shown when this item lands */
  note: string
}

const projectTier: Record<string, TierKey> = {
  Talkify: "purple",
  "Airbnb Clone": "purple",
  "Reddit Crawler": "green",
  Keynetic: "blue",
  "Portfolio 2023": "blue",
}

const job = experience[0]

/** Handwritten asides, keyed by project title. Rewrite these in your own words. */
const projectNotes: Record<string, string> = {
  Talkify: "live presence + chat over Socket.io",
  "Airbnb Clone": "cut Maps API calls by 20%",
  "Reddit Crawler": "search got 90% faster",
  Keynetic: "a keyboard shop, end to end",
  "Portfolio 2023": "my very first portfolio",
}

export const caseItems: CaseItem[] = [
  {
    id: "po-splitter",
    title: featured.title,
    kicker: featured.kicker,
    description: featured.summary,
    tier: "purple",
    target: "featured-project",
    glyph: "splitter",
    note: "saves the office ~15 hrs a week",
  },
  {
    id: "routewise",
    title: "RouteWise",
    kicker: job.company.split(" · ")[0],
    description: job.bullets[0],
    tier: "gold",
    target: "current-job",
    glyph: "route",
    note: "100+ aircraft parts, one screen",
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
    note: projectNotes[p.title] ?? "",
  })),
]

/** Chance of each item being the drop, as a percentage. */
export function dropOdds(item: CaseItem, items: CaseItem[] = caseItems) {
  const total = items.reduce((s, it) => s + TIERS[it.tier].weight, 0)
  return (TIERS[item.tier].weight / total) * 100
}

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
