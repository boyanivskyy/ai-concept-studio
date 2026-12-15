import { useEffect, useState } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { PIPELINE_STEPS } from '../data/ragData';

export function PipelineStepperVisual() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const indexingSteps = PIPELINE_STEPS.filter((s) => s.track === 'indexing');
  const querySteps = PIPELINE_STEPS.filter((s) => s.track === 'query');
  const current = PIPELINE_STEPS[activeIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PIPELINE_STEPS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  return (
    <InteractiveFrame
      title="Lab 02 · End-to-End RAG Architecture"
      hint="Click any stage or press Play to watch data transform"
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${isPlaying ? 'btn--red' : 'btn--active'}`}
          onClick={() => setIsPlaying((p) => !p)}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          {isPlaying ? 'Pause Trace' : 'Play Trace'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setIsPlaying(false);
            setActiveIndex(
              (prev) => (prev - 1 + PIPELINE_STEPS.length) % PIPELINE_STEPS.length
            );
          }}
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setIsPlaying(false);
            setActiveIndex((prev) => (prev + 1) % PIPELINE_STEPS.length);
          }}
        >
          Next <ChevronRight size={14} />
        </button>
        <span
          className="mono"
          style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--ink-muted)' }}
        >
          Stage {activeIndex + 1} / {PIPELINE_STEPS.length} ·{' '}
          {current.track === 'indexing' ? 'OFFLINE INDEXING' : 'ONLINE QUERY'}
        </span>
      </div>

      {/* Track 1: Offline Indexing */}
      <div style={{ marginBottom: '1rem' }}>
        <div
          className="mono"
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--accent-blue)',
            marginBottom: '0.45rem',
          }}
        >
          Track A · Offline Indexing Pipeline (Run once / on document update)
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '0.5rem',
          }}
        >
          {indexingSteps.map((step) => {
            const idx = PIPELINE_STEPS.findIndex((s) => s.id === step.id);
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIndex(idx);
                }}
                style={{
                  textAlign: 'left',
                  padding: '0.75rem',
                  cursor: 'pointer',
                  border: isActive
                    ? '2px solid var(--accent-blue)'
                    : '1px solid var(--border-mid)',
                  background: isActive
                    ? 'var(--accent-blue)'
                    : isPast
                    ? 'var(--accent-blue-soft)'
                    : 'var(--bg-canvas)',
                  color: isActive ? '#ffffff' : 'var(--ink-primary)',
                  transition: 'all 120ms ease',
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    opacity: isActive ? 0.9 : 0.65,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{step.stepNum}</span>
                  <ArrowRight size={12} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  {step.label}
                </div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    opacity: isActive ? 0.9 : 0.72,
                    marginTop: '0.15rem',
                  }}
                >
                  {step.shortDesc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Track 2: Online Query */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div
          className="mono"
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--accent-red)',
            marginBottom: '0.45rem',
          }}
        >
          Track B · Online Query Pipeline (Run live per user question)
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: '0.5rem',
          }}
        >
          {querySteps.map((step) => {
            const idx = PIPELINE_STEPS.findIndex((s) => s.id === step.id);
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex && activeIndex >= 4;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIndex(idx);
                }}
                style={{
                  textAlign: 'left',
                  padding: '0.75rem',
                  cursor: 'pointer',
                  border: isActive
                    ? '2px solid var(--accent-red)'
                    : '1px solid var(--border-mid)',
                  background: isActive
                    ? 'var(--accent-red)'
                    : isPast
                    ? 'var(--accent-red-soft)'
                    : 'var(--bg-canvas)',
                  color: isActive ? '#ffffff' : 'var(--ink-primary)',
                  transition: 'all 120ms ease',
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    opacity: isActive ? 0.9 : 0.65,
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{step.stepNum}</span>
                  <ArrowRight size={12} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: '0.25rem' }}>
                  {step.label}
                </div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    opacity: isActive ? 0.9 : 0.72,
                    marginTop: '0.15rem',
                  }}
                >
                  {step.shortDesc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Payload Inspector */}
      <div className="split-2">
        <div className="panel panel--white">
          <div className="panel__kicker">
            <span>What happens in {current.stepNum}: {current.label}</span>
          </div>
          <p style={{ fontSize: '0.92rem' }}>{current.detail}</p>
        </div>

        <div className="panel" style={{ background: 'var(--bg-ink)', color: '#f5f5f2', borderColor: 'var(--bg-ink)' }}>
          <div className="panel__kicker" style={{ color: '#a8a8b2' }}>
            <span>Data Shape · {current.artifactTitle}</span>
          </div>
          <pre
            className="mono"
            style={{
              margin: 0,
              fontSize: '0.78rem',
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
              color: '#ffffff',
            }}
          >
            {current.artifactPreview}
          </pre>
        </div>
      </div>
    </InteractiveFrame>
  );
}
