import { useState, type ChangeEvent, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowUpRight, Check, Copy, Loader2, Send } from "lucide-react"
import { profile } from "../data/content"
import { Reveal } from "./ui/motion"
import { EASE } from "./ui/motion-tokens"

const FORM_ENDPOINT = "https://formspree.io/f/xldlweyr"
type Status = "idle" | "sending" | "sent" | "error"

const field =
  "peer w-full rounded-xl border border-line bg-surface px-4 pb-2.5 pt-6 text-[15px] text-ink outline-none transition-colors duration-300 placeholder-transparent focus:border-accent/60 focus:bg-surface-2"
const label =
  "pointer-events-none absolute left-4 top-2 text-[11px] font-medium uppercase tracking-[0.12em] text-dim transition-all duration-300 peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-[0.12em] peer-focus:text-accent-hi"

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [status, setStatus] = useState<Status>("idle")
  const [copied, setCopied] = useState(false)

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus("sending")
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error(String(res.status))
      setForm({ name: "", email: "", message: "" })
      setStatus("sent")
      setTimeout(() => setStatus("idle"), 5000)
    } catch {
      setStatus("error")
    }
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden px-6 py-28 md:py-36">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(91_155_255/0.14),transparent)] blur-2xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-6xl gap-14 md:grid-cols-[1.1fr_1fr] md:gap-20">
        <div>
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-dim">
              <span className="text-accent">04</span> / Contact
            </p>
            <h2 className="mt-4 text-5xl font-semibold leading-[0.98] tracking-[-0.045em] md:text-7xl">
              Let's build
              <br />
              <span className="font-serif font-normal italic text-accent-hi">something useful.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 max-w-md text-lg leading-relaxed text-muted">
            I'm open to full-time roles and interesting projects. Send a note and I'll get back to you.
          </Reveal>
          <Reveal delay={0.15} className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="group inline-flex items-center gap-2 text-lg font-medium text-ink underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-accent"
            >
              {profile.email}
              <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
              aria-label="Copy email address"
            >
              {copied ? <Check size={13} className="text-live" /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <input id="name" name="name" value={form.name} onChange={onChange} required placeholder="Name" autoComplete="name" className={field} />
                <label htmlFor="name" className={label}>Name</label>
              </div>
              <div className="relative">
                <input id="email" name="email" type="email" value={form.email} onChange={onChange} required placeholder="Email" autoComplete="email" className={field} />
                <label htmlFor="email" className={label}>Email</label>
              </div>
            </div>
            <div className="relative">
              <textarea id="message" name="message" value={form.message} onChange={onChange} required rows={6} placeholder="Message" className={`${field} resize-none`} />
              <label htmlFor="message" className={label}>Message</label>
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="group mt-2 inline-flex h-14 items-center justify-center gap-2 overflow-hidden rounded-full bg-ink px-8 text-[15px] font-medium text-bg transition-all duration-300 hover:shadow-[0_0_40px_rgb(91_155_255/0.35)] active:scale-[0.98] disabled:opacity-70"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={status}
                  className="inline-flex items-center gap-2"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {status === "sending" ? (
                    <><Loader2 size={16} className="animate-spin" /> Sending…</>
                  ) : status === "sent" ? (
                    <><Check size={16} /> Sent. Thank you!</>
                  ) : (
                    <>Send message <Send size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></>
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <AnimatePresence>
              {status === "error" && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-red-300"
                >
                  That didn't go through. Please try again, or email me directly.
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </section>
  )
}

export default Contact
