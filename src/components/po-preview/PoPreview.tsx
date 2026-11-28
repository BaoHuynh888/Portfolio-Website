import { useCallback, useEffect, useReducer, useRef } from 'react';
import { PipelineTheater } from './PipelineTheater';
import { Connector, FileDeck, FolderTree, MetaPills, ScanStack, Stage, SummaryCard, TransferBay } from './PipelineStages';
import { initialPipeline, pipelineReducer, previewScript, railStep, type PipelineState } from './pipeline';
import './po-preview.css';

const RAIL = ['Scan', 'Analyze', 'Split', 'Route', 'Done'];
/** Pause on the "filed" screen before the run starts over. */
const LOOP_PAUSE_MS = 4500;

function StageRail({ state }: { state: PipelineState }) {
  const step = railStep(state);
  const warn = state.phase === 'needs_confirmation' || state.phase === 'failed';
  const done = state.phase === 'completed';
  return (
    <ol className="pl-rail" aria-label="Progress">
      {RAIL.map((label, i) => {
        const cls = i < step || done ? 'is-done' : i === step ? `is-active${warn ? ' is-warn' : ''}` : '';
        return (
          <li key={label} className={cls} aria-current={i === step ? 'step' : undefined}>
            <span className="pl-rail-dot">{i < step || done ? '✓' : i + 1}</span>
            <span className="pl-rail-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The PO Folder Splitter's "Watch a preview" run, laid out as in the real tool: rail, theater, then the
 * scan deck → file deck → destination & transfer bay → summary. It plays while the card is on screen,
 * loops after each run, and stops its timers when scrolled away.
 */
export default function PoPreview() {
  const [state, dispatch] = useReducer(pipelineReducer, undefined, initialPipeline);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const visible = useRef(false);

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    stop();
    const script = previewScript();
    for (const { at, event } of script) timers.current.push(window.setTimeout(() => dispatch(event), at));
    const end = script[script.length - 1].at + LOOP_PAUSE_MS;
    timers.current.push(window.setTimeout(() => { if (visible.current) play(); }, end));
  }, [stop]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // The preview is taller than a phone screen, so "visible" means any part of it is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) { if (!timers.current.length) play(); }
      else stop();
    }, { threshold: 0, rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [play, stop]);

  const phase = state.phase;
  const sorted = state.files.length > 0;

  return (
    <div ref={root} className="pl is-preview">
      <div className="pl-top">
        <StageRail state={state} />
        <div className="pl-top-actions">
          <span className="pl-preview-tag">Preview</span>
          <button type="button" className="pl-replay" onClick={play} aria-label="Replay the preview">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
            </svg>
            Replay
          </button>
        </div>
      </div>

      <PipelineTheater state={state} />

      {/* Stage 1 */}
      <Stage
        n={1} title="Bulk Scan Deck" active={phase === 'idle' || phase === 'analyzing'} done={sorted}
        sub={state.model && phase === 'analyzing' ? `Analyzing with ${state.model}` : undefined}
      >
        <div className="pl-scan">
          <ScanStack state={state} />
          <div className="pl-scan-side">
            {state.source && (
              <div className="pl-src">
                <span className="pl-src-name" title={state.source.name}>{state.source.name}</span>
                <span className="pl-src-meta">{state.source.sizeMB.toFixed(1)} MB · {state.source.pageCount} pages</span>
              </div>
            )}
            <MetaPills state={state} />
          </div>
        </div>
      </Stage>

      <Connector live={phase === 'analyzing' || phase === 'splitting'} />

      {/* Stage 2 */}
      <Stage
        n={2} title="Extracted File Deck" active={phase === 'splitting' || phase === 'needs_confirmation'} done={phase === 'routing' || phase === 'completed'}
        sub={state.files.length ? `${state.files.length} file${state.files.length === 1 ? '' : 's'}` : undefined}
      >
        <FileDeck files={state.files} />
      </Stage>

      <Connector live={phase === 'routing'} />

      {/* Stage 3 */}
      <Stage n={3} title="Destination Folder & Transfer Bay" active={phase === 'routing' || phase === 'failed'} done={phase === 'completed'}>
        <div className="pl-route">
          <FolderTree route={state.route} />
          <TransferBay state={state} />
        </div>
      </Stage>

      {/* Stage 4 */}
      {phase === 'completed' && (
        <>
          <Connector live={false} />
          <SummaryCard state={state} onReplay={play} />
        </>
      )}
    </div>
  );
}
