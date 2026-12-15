import { useEffect, useState } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { REACT_TRACE } from '../data/agentsData';

export function ReActLoopVisual() {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const current = REACT_TRACE[stepIdx];
  const cumulativeTokens = REACT_TRACE.slice(0, stepIdx + 1).reduce(
    (sum, t) => sum + t.tokensAdded,
    380
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % REACT_TRACE.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <InteractiveFrame
      title="Lab 02 · Live ReAct Loop (Thought -> Action -> Observation)"
      hint="Step through the while(!done) loop and watch the agent gather evidence"
      mission={{
        conceptId: 'agents',
        id: 'agents-react',
        goal: 'Step all the way to the final turn (Turn 4) to watch the agent finish the loop and emit its grounded final answer.',
        completed: stepIdx === REACT_TRACE.length - 1,
        successNote:
          'Loop terminated! The host runtime only exited when the LLM stopped emitting tool_calls and returned a plain text answer.',
      }}
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${playing ? 'btn--red' : 'btn--active'}`}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? 'Pause' : 'Play Loop'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setStepIdx((prev) => (prev - 1 + REACT_TRACE.length) % REACT_TRACE.length);
          }}
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setStepIdx((prev) => (prev + 1) % REACT_TRACE.length);
          }}
        >
          Next <ChevronRight size={14} />
        </button>

        <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
          Turn {current.step} / {REACT_TRACE.length} · Context: {cumulativeTokens} tok
        </span>
      </div>

      {/* Turn Selector Pills */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '0.45rem',
          marginBottom: '1rem',
        }}
      >
        {REACT_TRACE.map((turn, idx) => {
          const isCurrent = idx === stepIdx;
          const isDone = idx < stepIdx;
          return (
            <button
              key={turn.step}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(idx);
              }}
              style={{
                textAlign: 'left',
                padding: '0.55rem 0.65rem',
                cursor: 'pointer',
                border: isCurrent
                  ? '1.5px solid var(--accent-blue)'
                  : '1px solid var(--border-mid)',
                background: isCurrent
                  ? 'var(--accent-blue)'
                  : isDone
                  ? 'var(--accent-blue-soft)'
                  : 'var(--bg-canvas)',
                color: isCurrent ? '#ffffff' : 'var(--ink-primary)',
              }}
            >
              <div className="mono" style={{ fontSize: '0.68rem', opacity: 0.8 }}>
                TURN {turn.step}
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                {turn.phase === 'final' ? 'Final Answer' : 'Tool Call'}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        <div className="panel panel--white">
          <div className="panel__kicker">
            <span style={{ color: 'var(--accent-blue)' }}>1. Thought (LLM Reasoning)</span>
            <span className="mono">{current.title}</span>
          </div>
          <p style={{ fontSize: '0.9rem' }}>{current.thought}</p>
        </div>

        {current.actionJson && (
          <div className="split-2">
            <div className="panel" style={{ background: 'var(--bg-ink)', borderColor: 'var(--border-mid)' }}>
              <div className="panel__kicker" style={{ color: '#a8a8b2' }}>
                <span>2. Action (Structured Tool Call)</span>
              </div>
              <pre className="mono" style={{ margin: 0, fontSize: '0.76rem', color: '#93c5fd', whiteSpace: 'pre-wrap' }}>
                {current.actionJson}
              </pre>
            </div>

            <div className="panel panel--amber">
              <div className="panel__kicker">
                <span style={{ color: 'var(--accent-amber)' }}>3. Observation (Appended to Context)</span>
                <span className="mono">+{current.tokensAdded} tok</span>
              </div>
              <pre className="mono" style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-primary)', whiteSpace: 'pre-wrap' }}>
                {current.observation}
              </pre>
            </div>
          </div>
        )}

        {current.finalAnswer && (
          <div className="panel panel--green">
            <div className="panel__kicker">
              <span style={{ color: 'var(--accent-green)' }}>Final Verified Answer (Loop Exits)</span>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
              {current.finalAnswer}
            </p>
          </div>
        )}
      </div>
    </InteractiveFrame>
  );
}
