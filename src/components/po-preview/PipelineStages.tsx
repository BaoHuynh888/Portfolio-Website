import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  categoryLabel, formatPageList, META_KEYS, META_LABEL, notableFiles,
  type FileCard, type FileStatus, type FolderNode, type PipelineState,
} from './pipeline';

/**
 * The four stage panels under the theater, ported from the PO sorter's PipelineView.
 * Read-only here: the preview has no file picker, editing, review buttons or Drive connection.
 */

/** A labeled process container with its stage number. */
export function Stage({ n, title, sub, active, done, children, className = '' }: {
  n: number; title: string; sub?: ReactNode; active?: boolean; done?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <section className={`pl-stage${active ? ' is-active' : ''}${done ? ' is-done' : ''} ${className}`}>
      <header className="pl-stage-head">
        <span className="pl-stage-n">{done ? '✓' : n}</span>
        <h3>{title}</h3>
        {sub && <span className="pl-stage-sub">{sub}</span>}
      </header>
      {children}
    </section>
  );
}

/** The flowing connector between two stages. */
export function Connector({ live }: { live: boolean }) {
  return <div className={`pl-connector${live ? ' is-live' : ''}`} aria-hidden="true"><span /></div>;
}

// ---------- Stage 1: Bulk Scan Deck ----------

export function ScanStack({ state }: { state: PipelineState }) {
  const src = state.source;
  const reading = src && src.readTotal > 0 && src.readDone < src.readTotal;
  if (!src) {
    return (
      <div className="pl-stack is-empty">
        <span className="pl-stack-sheet" /><span className="pl-stack-sheet" /><span className="pl-stack-sheet pl-stack-top">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
          <strong>Drop the scanned PDF</strong>
          <span>or click to choose</span>
        </span>
      </div>
    );
  }
  return (
    <div className={`pl-stack${state.phase === 'analyzing' ? ' is-scanning' : ''}${state.files.length ? ' is-dealt' : ''}`}>
      <span className="pl-stack-sheet" /><span className="pl-stack-sheet" />
      <span className="pl-stack-sheet pl-stack-top">
        <span className="pl-stack-lines" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        {state.phase === 'analyzing' && <span className="pl-beam" aria-hidden="true" />}
      </span>
      <span className="pl-badge pl-badge-pages">{reading ? `${src.readDone}/${src.readTotal}` : src.pageCount} pg</span>
      <span className="pl-badge pl-badge-pdf">PDF</span>
    </div>
  );
}

export function MetaPills({ state }: { state: PipelineState }) {
  return (
    <div className="pl-pills">
      {META_KEYS.map((k, i) => {
        const pill = state.meta[k];
        return (
          <div key={k} className={`pl-pill is-${pill.status}`} style={{ ['--i' as string]: i }}>
            <span className="pl-pill-key">{META_LABEL[k]}</span>
            <span className="pl-pill-value">
              {pill.status === 'reading' ? <span className="pl-shimmer" aria-label="Reading" /> : pill.value || <span className="pl-pill-blank">—</span>}
              {pill.status === 'locked' || pill.status === 'confirmed' ? <span className="pl-lock" aria-hidden="true">✓</span> : null}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Stage 2: Extracted File Deck ----------

const STATUS_LABEL: Record<FileStatus, string> = { splitting: 'Splitting', ready: 'Ready', routing: 'Routing', uploaded: 'Uploaded', needs_review: 'Needs review' };

export function FileDeck({ files }: { files: FileCard[] }) {
  if (!files.length) return <div className="pl-deck-empty">Files appear here once the pages are sorted.</div>;
  return (
    <ul className="pl-deck">
      {files.map((f, i) => (
        <li key={f.id} className={`pl-card is-${f.status}`} style={{ ['--i' as string]: i }}>
          <div className="pl-card-top">
            <span className="pl-pdf">PDF</span>
            <span key={f.status} className={`pl-status is-${f.status}`}>{f.status === 'splitting' || f.status === 'routing' ? <span className="pl-dot-spin" aria-hidden="true" /> : null}{STATUS_LABEL[f.status]}</span>
          </div>
          <div className="pl-card-name" title={f.filename}>{f.filename}</div>
          <div className="pl-card-tags">
            <span className={`pl-tag cat-${f.category}`}>{categoryLabel(f.category)}</span>
            <span className="pl-range">{f.pages.length === 1 ? 'Page' : 'Pages'} {formatPageList(f.pages)}</span>
          </div>
          {f.flag && <div className={`pl-card-flag${f.status === 'needs_review' ? ' is-open' : ''}`}>{f.flag}</div>}
          <div className="pl-card-bar" aria-hidden="true"><i /></div>
        </li>
      ))}
    </ul>
  );
}

// ---------- Stage 3: Destination Folder & Transfer Bay ----------

const NODE_LABEL: Record<FolderNode['status'], string> = { pending: '', checking: 'Checking', exists: 'Exists', created: 'Created', failed: 'Failed' };

export function FolderTree({ route }: { route: FolderNode[] }) {
  if (!route.length) return <div className="pl-tree-empty">The destination path appears when Google Drive is connected.</div>;
  return (
    <ol className="pl-tree">
      {route.map((n, i) => (
        <li key={`${i}-${n.name}`} className={`pl-node is-${n.status}${i === route.length - 1 ? ' is-target' : ''}`} style={{ ['--d' as string]: Math.min(i, 6) }}>
          {/* sweep while checking, a one-shot flash when it resolves; clipped to the row */}
          <span key={`fx-${n.status}`} className="pl-node-fx" aria-hidden="true" />
          <span className="pl-node-icon" aria-hidden="true">
            {i === 0
              ? <svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M7.7 3h8.6l5.4 9.4-4.3 7.6H6.6l-4.3-7.6zM9 5l-4.3 7.5L7.6 18h8.8l2.9-5.5L15 5z" /></svg>
              : <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2h8.4A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" /></svg>}
          </span>
          <span className="pl-node-name">{n.name}</span>
          <span className="pl-node-badge-wrap">
            {NODE_LABEL[n.status] && (
              <span key={n.status} className={`pl-node-badge is-${n.status}`}>
                {n.status === 'checking' && <span className="pl-dot-spin" aria-hidden="true" />}
                {NODE_LABEL[n.status]}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface Traveler { id: string; name: string; landing: boolean; failed?: boolean }
const LAND_MS = 480;
const shortName = (n: string) => n.replace(/^.*?_Line-\d+_/, '').replace(/\.pdf$/i, '');

/**
 * One continuous trip per file: it starts gliding when the upload starts, waits at the end of the track while the
 * upload runs, and drops into the folder when it finishes. Trips overlap, so back-to-back uploads read as a stream.
 */
function useTravelers(files: FileCard[]): Traveler[] {
  const [chips, setChips] = useState<Traveler[]>([]);
  const prev = useRef(new Map<string, FileStatus>());
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const before = prev.current;
    prev.current = new Map(files.map((f) => [f.id, f.status]));
    if (!files.length) { setChips([]); return; }
    const started = files.filter((f) => f.status === 'routing' && before.get(f.id) !== 'routing');
    const ended = files.filter((f) => before.get(f.id) === 'routing' && f.status !== 'routing');
    if (!started.length && !ended.length) return;
    setChips((cur) => {
      let next = cur.map((c) => {
        const e = ended.find((f) => f.id === c.id);
        return e ? { ...c, landing: true, failed: e.status !== 'uploaded' } : c;
      });
      for (const f of started) if (!next.some((c) => c.id === f.id)) next = [...next, { id: f.id, name: shortName(f.filename), landing: false }];
      return next;
    });
    for (const f of ended) {
      timers.current.push(window.setTimeout(() => setChips((cur) => cur.filter((c) => c.id !== f.id || !c.landing)), LAND_MS));
    }
  }, [files]);
  return chips;
}

/** The track the file cards travel along, and the PO line folder they land in. */
export function TransferBay({ state }: { state: PipelineState }) {
  const target = state.route[state.route.length - 1];
  const landed = state.files.filter((f) => f.status === 'uploaded');
  const chips = useTravelers(state.files);
  return (
    <div className="pl-bay">
      <div className={`pl-track${state.phase === 'routing' ? ' is-live' : ''}`} aria-hidden="true">
        <span className="pl-track-rail" />
        {chips.map((c) => (
          <span key={c.id} className={`pl-traveler-track${c.landing ? (c.failed ? ' is-failed' : ' is-landing') : ''}`}>
            <span className="pl-traveler"><span className="pl-pdf">PDF</span>{c.name}</span>
          </span>
        ))}
      </div>
      <div className={`pl-target${target?.status === 'created' || target?.status === 'exists' ? ' is-open' : ''}${state.phase === 'completed' ? ' is-done' : ''}`}>
        <div className="pl-target-head">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2h8.4A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" /></svg>
          <span className="pl-target-name">{target?.name ?? 'PO line folder'}</span>
          <span className="pl-target-count">{landed.length}/{state.files.length || '–'}</span>
        </div>
        {/* A slot per file from the start, so the list never grows and jumps; each file slides into its slot. */}
        <ul className="pl-landed">
          {state.files.map((f) => (f.status === 'uploaded'
            ? <li key={`${f.id}-in`} className="is-in"><span className="pl-pdf">PDF</span>{f.filename}</li>
            : <li key={`${f.id}-wait`} className="is-wait"><span className="pl-pdf">PDF</span>{f.filename}</li>))}
        </ul>
      </div>
    </div>
  );
}

// ---------- Stage 4: Completion ----------

export function SummaryCard({ state, onReplay }: { state: PipelineState; onReplay: () => void }) {
  const flags = notableFiles(state.files);
  return (
    <div className="pl-summary" role="status">
      <div className="pl-summary-mark" aria-hidden="true">✓</div>
      <div className="pl-summary-body">
        <strong>{state.result?.uploaded ?? 0} PDF{state.result?.uploaded === 1 ? '' : 's'} routed</strong>
        <span className="pl-summary-path">{state.result?.path}</span>
        {flags.length > 0 && <div className="pl-summary-flags">{flags.map((f) => <span key={f} className="pl-flag">{f}</span>)}</div>}
      </div>
      <div className="pl-summary-actions">
        <button type="button" className="pl-summary-btn" onClick={onReplay}>Scan next stack</button>
      </div>
    </div>
  );
}
