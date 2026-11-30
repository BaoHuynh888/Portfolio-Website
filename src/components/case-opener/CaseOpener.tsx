import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, FolderTree, Package, RotateCcw, Route, Volume2, VolumeX, X } from "lucide-react"
import { EASE } from "../ui/motion-tokens"
import { caseItems, pickWeighted, TIERS, type CaseItem } from "./caseItems"
import { caseAudio } from "./caseSounds"

const REEL_LEN = 64
const WIN_INDEX = 56
const GAP = 8
const MUTE_KEY = "case-opener-muted"

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "1"
  } catch {
    return false
  }
}

/** A reel of random filler drops with the winner placed at WIN_INDEX. No item sits next to itself. */
function buildReel(winner: CaseItem): CaseItem[] {
  const reel: CaseItem[] = []
  for (let i = 0; i < REEL_LEN; i++) {
    if (i === WIN_INDEX) {
      reel.push(winner)
      continue
    }
    let it = pickWeighted(caseItems)
    for (let n = 0; n < 6 && (it === reel[i - 1] || (i === WIN_INDEX - 1 && it === winner)); n++) it = pickWeighted(caseItems)
    reel.push(it)
  }
  return reel
}

function TileArt({ item, compact }: { item: CaseItem; compact?: boolean }) {
  const color = TIERS[item.tier].color
  if (item.glyph) {
    const Icon = item.glyph === "splitter" ? FolderTree : Route
    return (
      <div className="absolute inset-0 grid place-items-center">
        <Icon size={compact ? 22 : 46} strokeWidth={1.5} style={{ color, filter: `drop-shadow(0 0 14px ${color})` }} />
      </div>
    )
  }
  return (
    <img
      src={item.image}
      alt=""
      draggable={false}
      className={`absolute inset-0 h-full w-full ${item.fit === "icon" ? "object-contain p-5" : "object-cover object-left-top"}`}
    />
  )
}

function ReelTile({ item, width, isWinner, onPick }: { item: CaseItem; width: number; isWinner: boolean; onPick: () => void }) {
  const tier = TIERS[item.tier]
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 70%, ${tier.color}55, transparent 70%)` }}
          aria-hidden="true"
        />
        <TileArt item={item} />
      </div>
      <div className="px-2.5 pb-2.5 pt-2 text-left">
        <p className="truncate text-[13px] font-semibold text-ink">{item.title}</p>
        <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: tier.color }}>
          {tier.label}
        </p>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: tier.color }} aria-hidden="true" />
    </>
  )
  const base = "relative shrink-0 overflow-hidden rounded-md bg-gradient-to-b from-[#2a2e35] to-[#1a1d22]"
  if (!isWinner) {
    return (
      <div className={base} style={{ width }} aria-hidden="true">
        {body}
      </div>
    )
  }
  return (
    <motion.button
      type="button"
      onClick={onPick}
      className={`${base} cursor-pointer`}
      style={{ width }}
      initial={false}
      animate={{ scale: 1.06, boxShadow: `0 0 0 2px ${tier.color}, 0 0 40px ${tier.color}88` }}
      whileHover={{ scale: 1.1 }}
      transition={{ duration: 0.5, ease: EASE }}
      aria-label={`Open ${item.title}`}
    >
      {body}
    </motion.button>
  )
}

export default function CaseOpener({ onClose }: { onClose: () => void }) {
  const reduced = useReducedMotion()
  const [itemW] = useState(() => (window.innerWidth < 640 ? 124 : 172))
  const [reel, setReel] = useState<CaseItem[]>([])
  const [spinId, setSpinId] = useState(0)
  const [winner, setWinner] = useState<CaseItem | null>(null)
  const [muted, setMuted] = useState(readMuted)

  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const pending = useRef<{ reel: CaseItem[]; winner: CaseItem } | null>(null)
  const landing = useRef<number | null>(null) // where in the winning tile the marker stopped, 0–1
  const started = useRef(false)

  caseAudio.muted = muted

  const spin = useCallback(() => {
    caseAudio.wake()
    const w = pickWeighted(caseItems)
    const r = buildReel(w)
    pending.current = { reel: r, winner: w }
    landing.current = null
    setWinner(null)
    setReel(r)
    setSpinId((n) => n + 1)
    caseAudio.unlock()
  }, [])

  // Spin as soon as the case opens.
  useEffect(() => {
    if (started.current) return
    started.current = true
    spin()
  }, [spin])

  // Run the reel: ease out over ~6 s, ticking each time a tile crosses the marker.
  useLayoutEffect(() => {
    const vp = viewport.current
    const tr = track.current
    const job = pending.current
    if (!spinId || !vp || !tr || !job) return
    const step = itemW + GAP
    const center = vp.clientWidth / 2
    const frac = 0.12 + Math.random() * 0.76
    const startX = 0
    const endX = center - (WIN_INDEX * step + frac * itemW)
    const duration = reduced ? 1200 : 6200
    let lastIdx = Math.floor((center - startX) / step)
    let raf = 0
    let revealTimer = 0
    const t0 = performance.now()
    tr.style.transform = `translate3d(${startX}px,0,0)`

    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 4)
      const x = startX + (endX - startX) * eased
      tr.style.transform = `translate3d(${x}px,0,0)`
      const idx = Math.floor((center - x) / step)
      if (idx !== lastIdx) {
        lastIdx = idx
        caseAudio.tick()
      }
      if (p < 1) {
        raf = requestAnimationFrame(frame)
      } else {
        landing.current = frac
        revealTimer = window.setTimeout(() => {
          setWinner(job.winner)
          caseAudio.reveal(job.winner.tier)
        }, 180)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(revealTimer)
    }
  }, [spinId, itemW, reduced])

  // Keep the winning tile under the marker if the window is resized after landing.
  useEffect(() => {
    const onResize = () => {
      const vp = viewport.current
      const tr = track.current
      if (!vp || !tr || landing.current === null) return
      const x = vp.clientWidth / 2 - (WIN_INDEX * (itemW + GAP) + landing.current * itemW)
      tr.style.transform = `translate3d(${x}px,0,0)`
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [itemW])

  // Lock page scroll, close on Escape, and move focus into the dialog.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    const prevFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = "hidden"
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
      prevFocus?.focus({ preventScroll: true })
    }
  }, [onClose])

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m
      try {
        localStorage.setItem(MUTE_KEY, next ? "1" : "0")
      } catch {
        /* storage unavailable: the choice just won't be remembered */
      }
      return next
    })
  }

  const goTo = (item: CaseItem) => {
    onClose()
    document.body.style.overflow = ""
    requestAnimationFrame(() => {
      const el = document.getElementById(item.target)
      if (!el) return
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
      el.style.setProperty("--flash", TIERS[item.tier].color)
      el.classList.remove("case-flash")
      // restart the animation once the scroll has mostly arrived
      window.setTimeout(() => {
        void el.offsetWidth
        el.classList.add("case-flash")
        window.setTimeout(() => el.classList.remove("case-flash"), 2400)
      }, reduced ? 0 : 500)
    })
  }

  const tier = winner ? TIERS[winner.tier] : null

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)]"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {/* title bar */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f5c542]/10 text-[#f5c542] ring-1 ring-[#f5c542]/30">
            <Package size={18} />
          </span>
          <div className="min-w-0">
            <h2 id="case-title" className="truncate text-base font-semibold tracking-[-0.01em] sm:text-lg">
              Work and Project Cases
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">{caseItems.length} items · one drop per spin</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink"
              aria-label={muted ? "Turn sound on" : "Mute sound"}
              aria-pressed={muted}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* the reel */}
        <div ref={viewport} className="relative overflow-hidden bg-[#0b0d10] py-6 sm:py-8">
          <div ref={track} className="flex will-change-transform" style={{ gap: GAP }}>
            {reel.map((item, i) => (
              <ReelTile
                key={`${spinId}-${i}`}
                item={item}
                width={itemW}
                isWinner={!!winner && i === WIN_INDEX}
                onPick={() => goTo(item)}
              />
            ))}
          </div>
          {/* edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0b0d10] to-transparent sm:w-32" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0b0d10] to-transparent sm:w-32" aria-hidden="true" />
          {/* centre marker */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2" aria-hidden="true">
            <span className="absolute left-1/2 top-0 -translate-x-1/2 border-x-[7px] border-t-[9px] border-x-transparent border-t-[#f5c542]" />
            <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#f5c542] shadow-[0_0_12px_#f5c542]" />
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 border-x-[7px] border-b-[9px] border-x-transparent border-b-[#f5c542]" />
          </div>
        </div>

        {/* status / result */}
        <div className="min-h-[168px] border-t border-line px-4 py-5 sm:px-6" aria-live="polite">
          <AnimatePresence mode="wait">
            {!winner || !tier ? (
              <motion.div
                key="spinning"
                className="flex h-[128px] flex-col items-center justify-center gap-2 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-muted">Unlocking case…</p>
                <div className="flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-[#f5c542]"
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`won-${spinId}`}
                className="flex flex-col gap-5 sm:flex-row sm:items-center"
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: tier.color }}>
                    {tier.label} · You unboxed
                  </p>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{winner.title}</h3>
                  <p className="mt-0.5 text-sm text-accent-hi">{winner.kicker}</p>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted">{winner.description}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => goTo(winner)}
                    className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-300 active:scale-95"
                    style={{ background: tier.color, boxShadow: `0 0 30px ${tier.color}66` }}
                  >
                    Go to project
                    <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={spin}
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium text-ink transition-colors duration-300 hover:bg-white/5"
                  >
                    <RotateCcw size={15} />
                    Spin again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* case contents */}
        <div className="border-t border-line bg-bg/40 px-4 py-4 sm:px-6">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-dim">Contains one of the following</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {caseItems.map((item) => (
              <li key={item.id} className="relative flex items-center gap-2 overflow-hidden rounded-md bg-white/[0.03] py-2 pl-2 pr-2.5">
                <span className="relative h-7 w-9 shrink-0 overflow-hidden rounded-sm bg-black/30">
                  <TileArt item={item} compact />
                </span>
                <span className="truncate text-xs text-muted">{item.title}</span>
                <span className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: TIERS[item.tier].color }} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
