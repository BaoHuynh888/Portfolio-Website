import { useCallback, useEffect, useReducer, useRef } from 'react';
import { PipelineTheater } from './PipelineTheater';
import { initialPipeline, pipelineReducer, previewScript, railStep, type PipelineState } from './pipeline';
import './po-preview.css';

const RAIL = ['Scan', 'Analyze', 'Split', 'Route', 'Done'];
/** Pause on the "filed" screen before the run starts over. */
const LOOP_PAUSE_MS = 3800;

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
 * The PO Folder Splitter's "Watch a preview" run, as on the real tool. It plays while the card is on screen,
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
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) { if (!timers.current.length) play(); }
      else stop();
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [play, stop]);

  return (
    <div ref={root} className="pl">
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
    </div>
  );
}
