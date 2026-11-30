// Case-opening sounds, synthesised with the Web Audio API (no audio files to load).
// The tick is a short plastic "clack" played each time an item passes the marker;
// the unlock and reveal sounds bracket the spin.

import type { TierKey } from "./caseItems"

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

export class CaseAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null
  private lastTick = 0
  muted = false

  /** Must be called from a user gesture (a click) the first time so the browser allows audio. */
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext
      if (!AC) return
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.55
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === "suspended") void this.ctx.resume()
  }

  private ready() {
    if (this.muted || !this.ctx || !this.master) return null
    return { c: this.ctx, out: this.master, t: this.ctx.currentTime }
  }

  private noise(c: AudioContext) {
    if (!this.noiseBuf) {
      const len = Math.floor(c.sampleRate * 0.6)
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate)
      const d = this.noiseBuf.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    }
    return this.noiseBuf
  }

  /** A gain envelope: near-silent → peak in `attack` → near-silent after `decay`. */
  private env(c: AudioContext, t: number, peak: number, attack: number, decay: number) {
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
    return g
  }

  private click(c: AudioContext, out: AudioNode, t: number, freq: number, peak: number, len = 0.03) {
    const src = c.createBufferSource()
    src.buffer = this.noise(c)
    const bp = c.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.value = freq
    bp.Q.value = 3
    const g = this.env(c, t, peak, 0.001, len)
    src.connect(bp).connect(g).connect(out)
    src.start(t, Math.random() * 0.4)
    src.stop(t + len + 0.02)
  }

  private tone(c: AudioContext, out: AudioNode, t: number, type: OscillatorType, from: number, to: number, peak: number, len: number) {
    const o = c.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + len)
    const g = this.env(c, t, peak, 0.004, len)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + len + 0.05)
  }

  /**
   * The item-passing tick. `speed` is 0 (crawling) to 1 (full speed): fast ticks are short and bright,
   * slow ones land heavier and a little lower, like a pointer dragging over the last few pegs.
   * Ticks closer than 22 ms are dropped, as the real thing blurs at top speed.
   */
  tick(speed = 1) {
    const a = this.ready()
    if (!a) return
    if (a.t - this.lastTick < 0.022) return
    this.lastTick = a.t
    const { c, out, t } = a
    const slow = 1 - Math.min(1, Math.max(0, speed))
    const jitter = 0.94 + Math.random() * 0.12 // no two clicks quite the same
    this.click(c, out, t, (3600 - slow * 1300) * jitter, 0.42 + slow * 0.28, 0.022 + slow * 0.02)
    this.tone(c, out, t, "triangle", (1900 - slow * 700) * jitter, 800 - slow * 250, 0.09 + slow * 0.08, 0.026 + slow * 0.02)
  }

  /** A small wooden clack as the reel settles into place. */
  settle() {
    const a = this.ready()
    if (!a) return
    const { c, out, t } = a
    this.click(c, out, t, 1500, 0.35, 0.05)
    this.tone(c, out, t, "sine", 240, 120, 0.18, 0.09)
  }

  /** Latch clacks and a low thunk as the case opens. */
  unlock() {
    const a = this.ready()
    if (!a) return
    const { c, out, t } = a
    this.click(c, out, t, 2200, 0.5, 0.04)
    this.click(c, out, t + 0.09, 1600, 0.6, 0.05)
    this.tone(c, out, t + 0.09, "sine", 160, 60, 0.45, 0.22)
    // a short airy whoosh as the reel starts
    const src = c.createBufferSource()
    src.buffer = this.noise(c)
    const lp = c.createBiquadFilter()
    lp.type = "bandpass"
    lp.Q.value = 0.8
    lp.frequency.setValueAtTime(600, t + 0.15)
    lp.frequency.exponentialRampToValueAtTime(4000, t + 0.5)
    const g = this.env(c, t + 0.15, 0.18, 0.12, 0.35)
    src.connect(lp).connect(g).connect(out)
    src.start(t + 0.15)
    src.stop(t + 0.7)
  }

  /** The reveal chime. Rarer tiers get more notes and a longer shimmer. */
  reveal(tier: TierKey) {
    const a = this.ready()
    if (!a) return
    const { c, out, t } = a
    const chords: Record<TierKey, number[]> = {
      green: [523.25, 659.25],
      blue: [523.25, 659.25, 783.99],
      purple: [523.25, 659.25, 783.99, 1046.5],
      gold: [392, 523.25, 659.25, 783.99, 1046.5, 1318.5],
    }
    const notes = chords[tier]
    notes.forEach((f, i) => {
      const at = t + i * 0.07
      this.tone(c, out, at, "sine", f, f, 0.16, 1.1)
      this.tone(c, out, at, "triangle", f * 2, f * 2, 0.04, 0.6)
    })
    // sparkle on top for the rare ones
    if (tier === "purple" || tier === "gold") {
      for (let i = 0; i < 6; i++) this.tone(c, out, t + 0.3 + i * 0.06, "sine", 2093 + i * 220, 2093 + i * 220, 0.035, 0.25)
    }
    this.tone(c, out, t, "sine", 110, 70, 0.35, 0.4)
  }
}

/** One audio engine for the page. The hero button wakes it inside its click so browsers allow sound. */
export const caseAudio = new CaseAudio()
