import { useEffect, useRef, useState } from 'react';
import { categoryLabel, formatPageList, META_KEYS, META_LABEL, type PipelinePhase, type PipelineState } from './pipeline';

/**
 * The animated "control room" from the PO sorter (ported as-is for the portfolio preview), in three columns:
 *   Extraction (progress ring + the four values typing in) · the flow (Scan → Gemini → Shared Drive, live counters) · live feed.
 * Everything is drawn from the pipeline state, and every change is eased (count-ups, typing, gliding rows), so it
 * moves as the real work moves. The only filler is the page ticker while Gemini reads (it really is reading every page).
 */

const STEP: Record<PipelinePhase, { n: number | string; label: string }> = {
  idle: { n: 1, label: 'Scan' },
  analyzing: { n: 2, label: 'Analyze' },
  splitting: { n: 3, label: 'Split' },
  needs_confirmation: { n: 3, label: 'Check' },
  routing: { n: 4, label: 'Route' },
  completed: { n: 5, label: 'Done' },
  failed: { n: '!', label: 'Stopped' },
};

function caption(s: PipelineState): string {
  switch (s.phase) {
    case 'idle': return s.source ? (s.source.readDone < s.source.readTotal ? 'opening the scan' : 'scan loaded') : 'waiting for a scan';
    case 'analyzing': return 'reading every page';
    case 'splitting': return s.files.some((f) => f.status === 'splitting') ? 'cutting the PDFs' : 'ready to route';
    case 'needs_confirmation': return 'a few things need a look';
    case 'routing': return 'routing to the shared drive';
    case 'completed': return 'filed';
    case 'failed': return 'transfer stopped';
  }
}

// ---------- small animation helpers ----------

/** True when the person asked for less motion: numbers and text then change immediately. */
function useReducedMotion(): boolean {
  const q = '(prefers-reduced-motion: reduce)';
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(q).matches);
  useEffect(() => {
    const m = window.matchMedia?.(q);
    if (!m) return;
    const on = () => setReduce(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return reduce;
}

/** Eases a number toward its target instead of jumping. */
function useCountUp(target: number, ms = 560): number {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    // Starts from wherever the number is now, so a new target mid-count retargets smoothly (no queue).
    const a = from.current;
    if (a === target) return;
    if (reduce) { from.current = target; setShown(target); return; }
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const v = a + (target - a) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduce]);
  return shown;
}

function Count({ value, className }: { value: number; className?: string }) {
  return <span className={className}>{Math.round(useCountUp(value))}</span>;
}

/** Reveals a new value a few characters at a time. */
function Typed({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(text.length);
  const last = useRef(text);
  useEffect(() => {
    if (text === last.current) return;
    last.current = text;
    if (reduce) { setN(text.length); return; }
    setN(0);
    const step = Math.max(1, Math.ceil(text.length / 14));
    const t = window.setInterval(() => setN((x) => { if (x + step >= text.length) { clearInterval(t); return text.length; } return x + step; }), 32);
    return () => clearInterval(t);
  }, [text, reduce]);
  return <>{text.slice(0, n)}{n < text.length && <span className="th-caret" />}</>;
}

/** Overall progress, 0–1. While Gemini reads (no real progress to report) it creeps forward and never stalls. */
function useProgress(s: PipelineState): number {
  const [analyzeMs, setAnalyzeMs] = useState(0);
  useEffect(() => {
    if (s.phase !== 'analyzing') { setAnalyzeMs(0); return; }
    const start = performance.now();
    const t = window.setInterval(() => setAnalyzeMs(performance.now() - start), 200);
    return () => clearInterval(t);
  }, [s.phase]);
  const files = s.files.length || 1;
  const readyShare = s.files.filter((f) => f.status !== 'splitting').length / files;
  const folders = s.route.length ? s.route.filter((n) => n.status === 'exists' || n.status === 'created').length / s.route.length : 0;
  const uploaded = s.files.filter((f) => f.status === 'uploaded').length / files;
  switch (s.phase) {
    case 'idle': return s.source ? 0.04 + 0.08 * (s.source.readTotal ? s.source.readDone / s.source.readTotal : 0) : 0;
    case 'analyzing': return 0.12 + 0.4 * (1 - Math.exp(-analyzeMs / 9000));
    case 'splitting': return 0.55 + 0.12 * readyShare;
    case 'needs_confirmation': return 0.62;
    case 'routing': return 0.68 + 0.08 * folders + 0.24 * uploaded;
    case 'completed': return 1;
    case 'failed': return 0.7;
  }
}

function Ring({ value, phase }: { value: number; phase: PipelinePhase }) {
  const pct = useCountUp(value * 100, 560);
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className={`th-ring is-${phase}`}>
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="55" r={r} className="th-ring-track" />
        <circle cx="55" cy="55" r={r} className="th-ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
      </svg>
      <div className="th-ring-text"><strong>{Math.round(pct)}<small>%</small></strong><span>{STEP[phase].label}</span></div>
    </div>
  );
}

// ---------- live feed ----------

type Tone = 'live' | 'accent' | 'warn' | 'muted';
const ROW_H = 38;
const VISIBLE = 5;
interface Row { id: number; time: string; label: string; value: string; tone: Tone; delay: number }

const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const short = (n: string) => n.replace(/^.*?_Line-[^_]*_/, '').replace(/\.pdf$/i, '');
const catLabel = categoryLabel;

/** Feed rows from what actually changed between two states (plus the page ticker while analyzing). */
function useFeed(s: PipelineState): Row[] {
  const [rows, setRows] = useState<Row[]>([]);
  const prev = useRef<PipelineState | null>(null);
  const seq = useRef(0);
  const push = (items: Omit<Row, 'id' | 'time' | 'delay'>[]) => {
    if (!items.length) return;
    // Only the newest few matter; a burst (8 files at once) drips in with a capped 45ms stagger, never a queue.
    const recent = items.slice(-(VISIBLE + 1));
    setRows((r) => [...r, ...recent.map((x, i) => ({ ...x, id: ++seq.current, time: clock(), delay: Math.min(i, 4) * 45 }))].slice(-(VISIBLE + 2)));
  };

  useEffect(() => {
    const p = prev.current;
    prev.current = s;
    if (!s.source) { setRows([]); return; }
    if (!p) return;
    const out: Omit<Row, 'id' | 'time' | 'delay'>[] = [];
    if (!p.source && s.source) out.push({ label: 'Scan received', value: s.source.name, tone: 'accent' });
    if (p.source && p.source.readDone < p.source.readTotal && s.source.readDone >= s.source.readTotal) out.push({ label: 'Pages opened', value: String(s.source.pageCount), tone: 'accent' });
    if (p.phase !== s.phase) {
      if (s.phase === 'analyzing') out.push({ label: 'Sent to Gemini', value: s.model || 'AI', tone: 'accent' });
      if (s.phase === 'needs_confirmation') out.push({ label: 'Needs a look', value: 'check', tone: 'warn' });
      if (s.phase === 'routing') out.push({ label: 'Connecting to Drive', value: 'secure', tone: 'accent' });
      if (s.phase === 'completed') out.push({ label: 'Filing complete', value: `${s.result?.uploaded ?? s.files.length} PDFs`, tone: 'live' });
      if (s.phase === 'failed') out.push({ label: 'Transfer stopped', value: 'see below', tone: 'warn' });
    }
    for (const k of META_KEYS) {
      const a = p.meta[k];
      const b = s.meta[k];
      if (b.value && (a.value !== b.value || a.status !== b.status) && ['locked', 'confirmed', 'entered'].includes(b.status) && s.phase !== 'idle') {
        out.push({ label: `${META_LABEL[k]} locked`, value: b.value, tone: 'live' });
      }
    }
    const before = new Map(p.files.map((f) => [f.id, f]));
    for (const f of s.files) {
      const o = before.get(f.id);
      if (!o) out.push({ label: catLabel(f.category), value: `p. ${formatPageList(f.pages)}`, tone: 'accent' });
      else if (o.status !== f.status) {
        if (f.status === 'ready' && o.status === 'splitting') out.push({ label: `${short(f.filename)}.pdf`, value: 'cut', tone: 'muted' });
        if (f.status === 'uploaded') out.push({ label: `${short(f.filename)}.pdf`, value: 'uploaded', tone: 'live' });
        if (f.status === 'needs_review') out.push({ label: short(f.filename), value: 'review', tone: 'warn' });
      }
    }
    s.route.forEach((n, i) => {
      const o = p.route[i];
      if (o && o.name === n.name && o.status !== n.status && (n.status === 'exists' || n.status === 'created')) {
        out.push({ label: n.name, value: n.status, tone: n.status === 'created' ? 'accent' : 'live' });
      }
    });
    push(out);
  }, [s]);

  // While Gemini reads, tick through the pages so the feed shows the scan moving.
  const pages = s.source?.pageCount ?? 0;
  useEffect(() => {
    if (s.phase !== 'analyzing' || !pages) return;
    let n = 0;
    const t = window.setInterval(() => {
      n = (n % pages) + 1;
      push([{ label: `Page ${n}`, value: 'scanning', tone: 'muted' }]);
    }, 480);
    return () => clearInterval(t);
  }, [s.phase, pages]);

  return rows;
}


/** Rows glide up as new ones arrive; the oldest fades out at the top instead of vanishing. */
function Feed({ rows, title, live, done }: { rows: Row[]; title: string; live: boolean; done: boolean }) {
  const shown = rows.slice(-(VISIBLE + 1));
  const offset = shown.length - VISIBLE;
  return (
    <div className="th-feed">
      <div className="th-feed-head">
        <Icon k="pdf" size={16} />
        <strong>{title}</strong>
        <span className={`th-live${live ? ' is-on' : ''}`}>{live ? 'LIVE' : done ? 'DONE' : 'READY'}</span>
      </div>
      <div className="th-rows" style={{ height: ROW_H * VISIBLE }}>
        {rows.length === 0 && <div className="th-row-empty">Drop a scanned PO folder to begin</div>}
        {shown.map((r, i) => {
          const pos = i - offset;
          return (
            <div
              key={r.id} className={`th-row is-${r.tone}`}
              style={{ transform: `translate3d(0, ${pos * ROW_H}px, 0)`, opacity: pos < 0 ? 0 : 0.5 + (0.5 * (pos + 1)) / VISIBLE }}
            >
              <div className="th-row-in" style={{ animationDelay: `${r.delay}ms` }}>
                <span className="th-time">{r.time}</span>
                <span className="th-label">{r.label}</span>
                <span className="th-value">{r.value}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- icons and flow ----------

const ICONS = {
  page: <path d="M7 3h7l4 4v14H7zM14 3v4h4" />,
  tag: <path d="M3 12V4h8l10 10-8 8zM7.5 7.5h.01" />,
  pdf: <path d="M6 3h9l4 4v14H6zM9 13h2a1.5 1.5 0 0 0 0-3H9v6M15 10v6M15 10h2.5" />,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  scan: <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" />,
};
const Icon = ({ k, size = 14 }: { k: keyof typeof ICONS; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[k]}</svg>
);

/** Chips are always there and fade in/out with the link, so starting and stopping is smooth. */
function Link({ icons, live }: { icons: (keyof typeof ICONS)[]; live: boolean }) {
  return (
    <div className={`th-link${live ? ' is-live' : ''}`} aria-hidden="true">
      <span className="th-link-line" />
      <span className="th-link-glow"><i /></span>
      <span className="th-chips">
        {icons.map((k, i) => {
          const delay = `${(-i * 2.4) / icons.length}s`;
          return (
            <span key={i} className="th-chip-track" style={{ animationDelay: delay }}>
              <span className="th-chip" style={{ animationDelay: delay }}><Icon k={k} /></span>
            </span>
          );
        })}
      </span>
    </div>
  );
}

function Starburst() {
  return (
    <svg viewBox="0 0 100 100" className="th-burst" aria-hidden="true">
      {/* Each ray sits in a rotated group, so CSS can scale the ray itself (a ripple around the circle while thinking). */}
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / 14} 50 50)`}>
          <line className="th-ray" style={{ ['--k' as string]: i }} x1="50" y1="40" x2="50" y2={i % 2 ? 18 : 10} />
        </g>
      ))}
      <circle className="th-core" cx="50" cy="50" r="9" />
    </svg>
  );
}

export function PipelineTheater({ state }: { state: PipelineState }) {
  const rows = useFeed(state);
  const progress = useProgress(state);
  const step = STEP[state.phase];
  const ph = state.phase;
  const reading = !!state.source && state.source.readDone < state.source.readTotal;
  const scanOn = !!state.source && (ph === 'idle' || ph === 'analyzing');
  const aiOn = ph === 'analyzing' || ph === 'splitting' || ph === 'needs_confirmation';
  const driveOn = ph === 'routing';
  const done = ph === 'completed';
  const live = ph === 'analyzing' || ph === 'splitting' || ph === 'routing' || reading;
  const feedTitle = ph === 'analyzing' ? 'Page scan' : ph === 'routing' ? 'Drive transfer' : done ? 'Filed' : state.files.length ? 'Extracted files' : 'Scan deck';
  const uploaded = state.files.filter((f) => f.status === 'uploaded').length;
  const cut = state.files.filter((f) => f.status !== 'splitting').length;
  const folders = state.route.filter((n) => n.status === 'exists' || n.status === 'created').length;
  const pages = state.source ? (reading ? state.source.readDone : state.source.pageCount) : 0;

  return (
    <div className={`th is-${ph}`}>
      <div className="th-sky" aria-hidden="true"><span /><span /><span /></div>
      <div className="th-floor" aria-hidden="true" />

      {/* Left: extraction */}
      <aside className="th-side th-extract">
        <div className="th-side-head"><span className="th-dot" />Extraction</div>
        <Ring value={progress} phase={ph} />
        <ul className="th-meta">
          {META_KEYS.map((k) => {
            const m = state.meta[k];
            const st = m.status === 'reading' ? 'reading' : m.value ? (m.status === 'conflict' || m.status === 'missing' ? 'warn' : 'ok') : m.status === 'missing' ? 'warn' : 'empty';
            return (
              <li key={k} className={`is-${st}`}>
                <span className="th-meta-key">{META_LABEL[k]}</span>
                <span className="th-meta-val">
                  {st === 'reading' ? <span className="th-scanline" /> : m.value ? <Typed text={m.value} /> : <span className="th-meta-blank">{st === 'warn' ? 'needed' : '—'}</span>}
                </span>
                <span className="th-meta-mark" aria-hidden="true">{st === 'ok' ? '✓' : st === 'warn' ? '!' : ''}</span>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Center: the flow */}
      <div className="th-center">
        <div key={`${step.n}-${step.label}`} className="th-step">
          <span className="th-step-n">{step.n}</span>
          <span>Step {typeof step.n === 'number' ? step.n : ''} · {step.label}</span>
        </div>

        <div className="th-stage">
          <div className={`th-node th-node-scan${scanOn ? ' is-on' : ''}${state.source ? ' is-ready' : ''}${done ? ' is-done' : ''}`}>
            <Icon k="scan" size={36} />
            {reading && <span className="th-node-sweep" />}
          </div>
          <Link icons={['page', 'page', 'tag', 'page']} live={ph === 'analyzing'} />
          <div className={`th-node th-node-ai${aiOn ? ' is-on' : ''}${ph === 'analyzing' ? ' is-fast' : ''}${done ? ' is-done' : ''}`}>
            <span className="th-orbit" aria-hidden="true" />
            <span className="th-orbit th-orbit-2" aria-hidden="true" />
            <Starburst />
          </div>
          <Link icons={['pdf', 'folder', 'pdf', 'pdf']} live={driveOn} />
          <div className={`th-node th-node-drive${driveOn ? ' is-on' : ''}${done ? ' is-done' : ''}`}>
            <span className={`th-drive-icon${done ? ' is-hidden' : ''}`}><Icon k="folder" size={36} /></span>
            <span className={`th-check${done ? ' is-shown' : ''}`}>✓</span>
          </div>
        </div>
        <div className="th-node-labels">
          <span>Scan</span><span>{state.model && ph === 'analyzing' ? state.model : 'Gemini'}</span><span>Shared drive</span>
        </div>

        <div className="th-stats">
          <div><Count value={pages} className="th-stat-n" /><span>pages</span></div>
          <div><Count value={cut} className="th-stat-n" /><span>PDFs cut</span></div>
          <div><Count value={folders} className="th-stat-n" /><span>folders</span></div>
          <div><Count value={uploaded} className="th-stat-n" /><span>filed</span></div>
        </div>

        <div key={caption(state)} className="th-caption">{caption(state)}</div>
      </div>

      {/* Right: live feed */}
      <aside className="th-side th-feed-side">
        <Feed rows={rows} title={feedTitle} live={live} done={done} />
        <div className="th-bar" aria-hidden="true"><span style={{ transform: `scaleX(${progress.toFixed(3)})` }} /></div>
      </aside>
    </div>
  );
}
