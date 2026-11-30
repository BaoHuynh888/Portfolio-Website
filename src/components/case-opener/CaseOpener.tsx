import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { ArrowRight, RotateCcw, Volume2, VolumeX, X } from "lucide-react"
import { caseItems, dropOdds, pickWeighted, TIERS, type CaseItem } from "./caseItems"
import { caseAudio } from "./caseSounds"
import TileArt from "./TileArt"

const REEL_LEN = 64
const WIN_INDEX = 56
/** Where the previous drop sits on a re-spin, so the reel carries on from where it stopped. */
const START_INDEX = 3
const GAP = 6
const POINTER = "#f2c14e"
const MUTE_KEY = "case-opener-muted"

/** Springs with a little weight to them, rather than one easing curve for everything. */
const LIFT = { type: "spring", stiffness: 520, damping: 26, mass: 0.8 } as const
const SETTLE_IN = { type: "spring", stiffness: 260, damping: 24, mass: 1 } as const

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "1"
  } catch {
    return false
  }
}

type Drop = { item: CaseItem; frac: number }

/** Random filler with the winner at WIN_INDEX (and the last drop at START_INDEX). No item sits next to itself. */
function buildReel(winner: CaseItem, carry?: CaseItem): CaseItem[] {
  const reel: CaseItem[] = []
  for (let i = 0; i < REEL_LEN; i++) {
    if (i === WIN_INDEX) reel.push(winner)
    else if (i === START_INDEX && carry) reel.push(carry)
    else {
      let it = pickWeighted(caseItems)
      for (let n = 0; n < 8 && (it === reel[i - 1] || (i === WIN_INDEX - 1 && it === winner)); n++) it = pickWeighted(caseItems)
      reel.push(it)
    }
  }
  return reel
}

/** Outline the section and pin a handwritten "you landed here" above it. */
function markLanding(el: HTMLElement, color: string) {
  el.style.setProperty("--flash", color)
  el.classList.remove("case-flash")
  void el.offsetWidth // restart the animation if it's still running from last time
  el.classList.add("case-flash")
  window.setTimeout(() => el.classList.remove("case-flash"), 2700)

  const r = el.getBoundingClientRect()
  const note = document.createElement("div")
  note.className = "case-note"
  note.style.color = color
  note.style.left = `${r.left + window.scrollX + 10}px`
  note.style.top = `${r.top + window.scrollY - 44}px`
  note.setAttribute("aria-hidden", "true")
  note.innerHTML =
    'you landed here<svg width="26" height="32" viewBox="0 0 26 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4c9 2 14 10 13 24"/><path d="M10 22l6 6 5-7"/></svg>'
  document.body.append(note)
  requestAnimationFrame(() => note.classList.add("is-in"))
  window.setTimeout(() => note.classList.remove("is-in"), 3400)
  window.setTimeout(() => note.remove(), 4000)
}

function ReelTile({ item, width, isWinner, onPick }: { item: CaseItem; width: number; isWinner: boolean; onPick: () => void }) {
  const tier = TIERS[item.tier]
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        <TileArt item={item} />
      </div>
      <div className="px-2.5 pb-3 pt-2 text-left">
        <p className="truncate text-[13px] font-medium leading-tight text-ink">{item.title}</p>
        <p className="mt-0.5 truncate text-[11px] leading-tight" style={{ color: tier.color }}>
          {tier.label}
        </p>
      </div>
      <motion.span
        className="absolute inset-x-0 bottom-0"
        style={{ background: tier.color }}
        initial={false}
        animate={{ height: isWinner ? 5 : 3 }}
        transition={LIFT}
        aria-hidden="true"
      />
    </>
  )
  const base = "relative shrink-0 overflow-hidden rounded-[5px] ring-1 ring-inset ring-white/[0.06]"
  const bg = { width, background: `linear-gradient(to top, ${tier.color}2e, transparent 55%), #1b1d21` }

  if (!isWinner) {
    return (
      <div
        className={`${base} transition-[opacity,filter] duration-500 group-data-[landed=true]:opacity-30 group-data-[landed=true]:saturate-[.15]`}
        style={bg}
        aria-hidden="true"
      >
        {body}
      </div>
    )
  }
  return (
    <motion.button
      type="button"
      onClick={onPick}
      className={`${base} cursor-pointer`}
      style={bg}
      initial={false}
      animate={{ y: -6, boxShadow: "0 16px 22px -12px rgb(0 0 0 / 0.8)" }}
      whileHover={{ y: -10 }}
      whileTap={{ y: -3, scale: 0.98 }}
      transition={LIFT}
      aria-label={`Go to ${item.title}`}
    >
      {body}
    </motion.button>
  )
}

/** A little hand-drawn arrow that draws itself in. */
function ScribbleArrow({ className }: { className?: string }) {
  return (
    <svg className={className} width="46" height="38" viewBox="0 0 46 38" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        d="M42 34C33 33 18 28 9 7"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: [0.3, 0, 0.2, 1], delay: 0.35 }}
      />
      <motion.path
        d="M3 13l6-7 7 5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.18, delay: 0.78 }}
      />
    </svg>
  )
}

export default function CaseOpener({ onClose }: { onClose: () => void }) {
  const reduced = !!useReducedMotion()
  const [itemW] = useState(() => (window.innerWidth < 640 ? 124 : 172))
  const [reel, setReel] = useState<CaseItem[]>([])
  const [spinId, setSpinId] = useState(0)
  const [landed, setLanded] = useState(false)
  const [winner, setWinner] = useState<CaseItem | null>(null)
  const [muted, setMuted] = useState(readMuted)

  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const ticker = useRef<HTMLSpanElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const pending = useRef<{ reel: CaseItem[]; winner: CaseItem; carry: Drop | null } | null>(null)
  const lastDrop = useRef<Drop | null>(null)
  const started = useRef(false)

  caseAudio.muted = muted

  const spin = useCallback(() => {
    caseAudio.wake()
    const w = pickWeighted(caseItems)
    const carry = lastDrop.current
    const r = buildReel(w, carry?.item)
    pending.current = { reel: r, winner: w, carry }
    lastDrop.current = null
    setLanded(false)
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

  // The spin itself. Three parts:
  //   1. wind-up: the reel is tugged back a few pixels, like a hand pulling it,
  //   2. the run: let go at full speed and slow down over ~6 s,
  //   3. settle: it coasts a hair past the stop and eases back.
  // Every tile that passes the pointer ticks the sound and knocks the pointer sideways.
  useLayoutEffect(() => {
    const vp = viewport.current
    const tr = track.current
    const job = pending.current
    if (!spinId || !vp || !tr || !job) return

    const step = itemW + GAP
    const center = vp.clientWidth / 2
    const frac = 0.12 + Math.random() * 0.68
    const over = reduced ? 0 : Math.min(6 + Math.random() * 10, (0.95 - frac) * itemW)
    const wind = reduced ? 0 : 16
    const startFrac = job.carry ? job.carry.frac : 0.5
    const startX = center - (START_INDEX * step + startFrac * itemW)
    const endX = center - (WIN_INDEX * step + frac * itemW)
    const T_WIND = reduced ? 0 : 170
    const T_RUN = reduced ? 1100 : 6000
    const T_SETTLE = reduced ? 0 : 520

    const at = (t: number) => {
      if (t < T_WIND) return startX + wind * Math.sin((t / T_WIND) * (Math.PI / 2))
      if (t < T_WIND + T_RUN) {
        const p = (t - T_WIND) / T_RUN
        const e = 1 - Math.pow(1 - p, 4)
        return startX + wind + (endX - over - (startX + wind)) * e
      }
      const p = Math.min(1, (t - T_WIND - T_RUN) / (T_SETTLE || 1))
      return endX - over + over * (0.5 - 0.5 * Math.cos(Math.PI * p))
    }

    let lastIdx = Math.floor((center - startX) / step)
    let lastX = startX
    let lastT = 0
    let flick: Animation | null = null
    let raf = 0
    const timers: number[] = []
    const t0 = performance.now()
    tr.style.transform = `translate3d(${startX}px,0,0)`
    if (ticker.current) ticker.current.textContent = job.reel[lastIdx]?.title ?? ""

    const frame = (now: number) => {
      const t = now - t0
      const x = at(t)
      tr.style.transform = `translate3d(${x}px,0,0)`
      const speed = Math.min(1, Math.abs(x - lastX) / Math.max(1, t - lastT) / 3)
      lastX = x
      lastT = t

      const idx = Math.floor((center - x) / step)
      if (idx !== lastIdx) {
        lastIdx = idx
        caseAudio.tick(speed)
        if (ticker.current) ticker.current.textContent = job.reel[idx]?.title ?? ""
        if (!reduced && pointer.current?.animate) {
          // fast: a short shove that never quite recovers; slow: a full knock and a wobble back
          flick?.cancel()
          const amp = 9 + (1 - speed) * 13
          flick = pointer.current.animate(
            [{ transform: `rotate(${amp}deg)` }, { transform: "rotate(0deg)" }],
            { duration: 120 + (1 - speed) * 260, easing: "cubic-bezier(.25,1.9,.5,1)" },
          )
        }
      }

      if (t < T_WIND + T_RUN + T_SETTLE) {
        raf = requestAnimationFrame(frame)
        return
      }
      lastDrop.current = { item: job.winner, frac }
      caseAudio.settle()
      setLanded(true)
      timers.push(
        window.setTimeout(() => {
          setWinner(job.winner)
          caseAudio.reveal(job.winner.tier)
        }, 260),
      )
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      flick?.cancel()
    }
  }, [spinId, itemW, reduced])

  // Keep the winning tile under the pointer if the window is resized after landing.
  useEffect(() => {
    const onResize = () => {
      const vp = viewport.current
      const tr = track.current
      const d = lastDrop.current
      if (!vp || !tr || !d) return
      tr.style.transform = `translate3d(${vp.clientWidth / 2 - (WIN_INDEX * (itemW + GAP) + d.frac * itemW)}px,0,0)`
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
      // leave room above the section (under the fixed header) for the handwritten note
      const top = el.getBoundingClientRect().top + window.scrollY - 150
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" })
      // mark it once the scroll has arrived (scrollend where supported, a timer otherwise)
      let done = false
      const mark = () => {
        if (done) return
        done = true
        window.removeEventListener("scrollend", mark)
        markLanding(el, TIERS[item.tier].color)
      }
      window.addEventListener("scrollend", mark)
      window.setTimeout(mark, reduced ? 50 : 1400)
    })
  }

  const tier = winner ? TIERS[winner.tier] : null

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-3 backdrop-blur-[2px] sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.2 }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121417] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)]"
        initial={{ opacity: 0, y: 56, rotate: -1.2 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        exit={{ opacity: 0, y: 24, transition: { duration: 0.18, ease: "easeIn" } }}
        transition={SETTLE_IN}
      >
        {/* title bar */}
        <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id="case-title" className="text-[17px] font-semibold tracking-[-0.01em]">
              Work and Project Cases
            </h2>
            <p className="mt-0.5 text-[13px] text-muted">{caseItems.length} projects inside. One comes out.</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
              aria-label={muted ? "Turn sound on" : "Mute sound"}
              aria-pressed={muted}
            >
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* the reel */}
        <div ref={viewport} className="relative overflow-hidden border-y border-white/[0.06] bg-[#0c0d0f] pb-7 pt-8">
          <div ref={track} data-landed={landed} className="group flex will-change-transform" style={{ gap: GAP }}>
            {reel.map((item, i) => (
              <ReelTile key={`${spinId}-${i}`} item={item} width={itemW} isWinner={landed && i === WIN_INDEX} onPick={() => goTo(item)} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#0c0d0f] to-transparent sm:w-28" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#0c0d0f] to-transparent sm:w-28" aria-hidden="true" />
          {/* the pointer: a thin line, a flap on top that gets knocked by each tile, a notch below */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2" aria-hidden="true">
            <span className="absolute inset-y-0 -left-px w-[2px]" style={{ background: POINTER, opacity: 0.85 }} />
            <div
              ref={pointer}
              className="absolute -left-[8px] top-0 h-[20px] w-[16px]"
              style={{ background: POINTER, clipPath: "polygon(0 0,100% 0,100% 48%,50% 100%,0 48%)", transformOrigin: "50% 0%" }}
            />
            <span className="absolute -left-[6px] bottom-0 h-[8px] w-[12px]" style={{ background: POINTER, clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
          </div>
        </div>

        {/* status / result */}
        <div className="relative min-h-[196px] px-5 py-5 sm:min-h-[172px] sm:px-6" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {!winner || !tier ? (
              <motion.p
                key="rolling"
                className="pt-1 text-[15px] text-muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              >
                {landed ? "Landed on " : "Rolling past "}
                <span ref={ticker} className="font-medium text-ink" />
              </motion.p>
            ) : (
              <motion.div
                key={`won-${spinId}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={SETTLE_IN}
                className="flex flex-col gap-5 sm:flex-row sm:items-end"
              >
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-[13px]" style={{ color: tier.color }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: tier.color }} aria-hidden="true" />
                    {tier.label}
                    <span className="text-dim">· {dropOdds(winner).toFixed(1)}% drop</span>
                  </p>
                  <h3 className="mt-1.5 text-[28px] font-semibold leading-tight tracking-[-0.03em]">{winner.title}</h3>
                  <p className="text-[14px] text-muted">{winner.kicker}</p>
                  {winner.note && (
                    <motion.p
                      className="mt-2 font-hand text-[22px] leading-none sm:hidden"
                      style={{ color: POINTER, rotate: -2 }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      {winner.note}
                    </motion.p>
                  )}
                  <p className="mt-3 line-clamp-2 max-w-2xl text-[14px] leading-relaxed text-muted">{winner.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <motion.button
                    type="button"
                    onClick={() => goTo(winner)}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14px] font-semibold text-white"
                    style={{ background: tier.color }}
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 1, scale: 0.98 }}
                    transition={LIFT}
                  >
                    Take me there
                    <ArrowRight size={15} />
                  </motion.button>
                  <button
                    type="button"
                    onClick={spin}
                    className="group inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-[14px] font-medium text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
                  >
                    <RotateCcw size={14} className="transition-transform duration-500 group-hover:-rotate-[200deg]" />
                    Spin again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* handwritten aside, pointing back up at the tile (wide screens) */}
          {winner?.note && (
            <motion.div
              key={`note-${spinId}`}
              className="pointer-events-none absolute right-[30%] top-1 hidden items-start gap-1 sm:flex"
              style={{ color: POINTER }}
              initial={{ opacity: 0, rotate: -6, y: 4 }}
              animate={{ opacity: 1, rotate: -3, y: 0 }}
              transition={{ ...SETTLE_IN, delay: 0.2 }}
              aria-hidden="true"
            >
              <ScribbleArrow className="-mt-1" />
              <span className="mt-4 font-hand text-[24px] leading-none">{winner.note}</span>
            </motion.div>
          )}
        </div>

        {/* what's in the case, with real odds */}
        <div className="border-t border-white/[0.06] bg-black/20 px-5 py-4 sm:px-6">
          <div className="flex items-baseline justify-between">
            <p className="text-[13px] text-muted">What's inside</p>
            <p className="text-[12px] text-dim">drop odds</p>
          </div>
          <ul className="mt-2 grid gap-x-6 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-4">
            {caseItems.map((item) => (
              <li key={item.id} className="flex items-center gap-2.5 py-1 text-[13px]">
                <span className="h-4 w-[3px] shrink-0 rounded-full" style={{ background: TIERS[item.tier].color }} aria-hidden="true" />
                <span className="relative h-6 w-8 shrink-0 overflow-hidden rounded-[3px] bg-black/40">
                  <TileArt item={item} compact />
                </span>
                <span className="min-w-0 flex-1 truncate text-ink/80">{item.title}</span>
                <span className="tabular-nums text-dim">{dropOdds(item).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
