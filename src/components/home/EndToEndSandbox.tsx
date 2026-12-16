import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PIPELINE_SCENARIOS } from '../../data/pipelineScenarios';

interface EndToEndSandboxProps {
  onOpenConcept: (conceptId: string) => void;
}

const ACCENT_VAR = {
  blue: 'var(--accent-blue)',
  green: 'var(--accent-green)',
  amber: 'var(--accent-amber)',
  red: 'var(--accent-red)',
};

export function EndToEndSandbox({ onOpenConcept }: EndToEndSandboxProps) {
  const [scenarioId, setScenarioId] = useState(PIPELINE_SCENARIOS[0].id);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenario =
    PIPELINE_SCENARIOS.find((s) => s.id === scenarioId) ??
    PIPELINE_SCENARIOS[0];
  const stage = scenario.stages[activeIdx] ?? scenario.stages[0];

  const elapsedMs = scenario.stages
    .slice(0, activeIdx + 1)
    .reduce((sum, s) => sum + s.latencyMs, 0);

  useEffect(() => {
    if (!playing) return;
    if (activeIdx >= scenario.stages.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setActiveIdx((prev) => Math.min(scenario.stages.length - 1, prev + 1));
    }, 1800);
    return () => window.clearTimeout(id);
  }, [playing, activeIdx, scenario.stages.length]);

  function handleSelectScenario(id: string) {
    setScenarioId(id);
    setActiveIdx(0);
    setPlaying(false);
  }

  return (
    <section className="atlas-section" aria-label="Live End-to-End AI Pipeline">
      <div className="atlas-section__head">
        <div>
          <div className="atlas-kicker mono">LIVE SYSTEM SANDBOX</div>
          <h2 className="atlas-section__title">
            Watch All 6 AI Layers Run on One Request
          </h2>
          <p className="atlas-section__desc">
            Instead of learning concepts in isolation, trace a single production
            prompt from raw BPE tokens all the way to a streamed, evaluated
            React UI card.
          </p>
        </div>

        <div className="sandbox-controls">
          <button
            type="button"
            className={`btn ${playing ? 'btn--red' : 'btn--blue'}`}
            onClick={() => {
              if (activeIdx >= scenario.stages.length - 1) setActiveIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause Trace' : 'Play End-to-End'}
          </button>
          <button
            type="button"
            className="btn"
            disabled={activeIdx === 0}
            onClick={() => {
              setPlaying(false);
              setActiveIdx((i) => Math.max(0, i - 1));
            }}
            aria-label="Previous stage"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="btn"
            disabled={activeIdx >= scenario.stages.length - 1}
            onClick={() => {
              setPlaying(false);
              setActiveIdx((i) =>
                Math.min(scenario.stages.length - 1, i + 1)
              );
            }}
            aria-label="Next stage"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPlaying(false);
              setActiveIdx(0);
            }}
            aria-label="Reset trace"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="sandbox-frame drafting-surface">
        {/* Scenario Switcher + Prompt Bar */}
        <div className="sandbox-top">
          <div className="sandbox-scenarios">
            {PIPELINE_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`btn ${sc.id === scenario.id ? 'btn--active' : ''}`}
                onClick={() => handleSelectScenario(sc.id)}
              >
                {sc.label}
              </button>
            ))}
          </div>
          <div className="sandbox-clock mono">
            <span>Stage {activeIdx + 1}/6</span>
            <span>·</span>
            <span>Elapsed {elapsedMs} ms</span>
          </div>
        </div>

        <div className="sandbox-prompt">
          <span className="sandbox-prompt__tag mono">USER PROMPT</span>
          <span className="sandbox-prompt__text">“{scenario.userPrompt}”</span>
        </div>

        {/* 6-Stage Animated Pipeline Strip */}
        <div className="sandbox-track">
          {scenario.stages.map((st, idx) => {
            const isActive = idx === activeIdx;
            const isPast = idx < activeIdx;
            return (
              <button
                key={st.id}
                type="button"
                className={`sandbox-node ${
                  isActive
                    ? 'sandbox-node--active'
                    : isPast
                    ? 'sandbox-node--past'
                    : ''
                }`}
                style={
                  isActive
                    ? { borderColor: ACCENT_VAR[st.accent] }
                    : undefined
                }
                onClick={() => {
                  setPlaying(false);
                  setActiveIdx(idx);
                }}
              >
                <div className="sandbox-node__head mono">
                  <span
                    style={{
                      color: isActive
                        ? ACCENT_VAR[st.accent]
                        : isPast
                        ? 'var(--accent-green)'
                        : 'var(--ink-muted)',
                    }}
                  >
                    {isPast ? '✓' : st.stepNum}
                  </span>
                  <span>+{st.latencyMs}ms</span>
                </div>
                <div className="sandbox-node__title">{st.stageTitle}</div>
                <div className="sandbox-node__concept mono">
                  {st.conceptLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Data-Flow Progress Conduit */}
        <div className="sandbox-conduit" aria-hidden="true">
          <svg
            viewBox="0 0 600 14"
            preserveAspectRatio="none"
            style={{ width: '100%', height: '14px', display: 'block' }}
          >
            <line
              x1="0"
              y1="7"
              x2="600"
              y2="7"
              stroke="var(--border-mid)"
              strokeWidth="2"
            />
            <line
              x1="0"
              y1="7"
              x2={Math.round(((activeIdx + 0.5) / scenario.stages.length) * 600)}
              y2="7"
              stroke={ACCENT_VAR[stage.accent]}
              strokeWidth="2.5"
              strokeDasharray="8 6"
              className="flow-pulse"
            />
          </svg>
        </div>

        {/* Active Stage Inspector */}
        <div className="sandbox-detail">
          <div className="sandbox-detail__left">
            <div className="sandbox-detail__eyebrow mono">
              <span style={{ color: ACCENT_VAR[stage.accent] }}>
                STAGE {stage.stepNum} · {stage.conceptLabel.toUpperCase()}
              </span>
              <span>
                {stage.metricLabel}: <strong>{stage.metricValue}</strong>
              </span>
            </div>
            <h3 className="sandbox-detail__title">{stage.stageTitle}</h3>
            <p className="sandbox-detail__summary">{stage.summary}</p>
            <button
              type="button"
              className="btn btn--blue"
              onClick={() => onOpenConcept(stage.conceptId)}
            >
              <span>Deep Dive: {stage.conceptLabel}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="sandbox-detail__right">
            <div className="panel panel--white" style={{ height: '100%' }}>
              <div className="panel__kicker">
                <span>{stage.payloadTitle}</span>
                <span className="mono">{stage.latencyMs} ms</span>
              </div>
              <div
                className="code-block"
                style={{
                  margin: '0.35rem 0 0',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.76rem',
                }}
              >
                {stage.payload}
              </div>

              {activeIdx >= 4 && (
                <div className="sandbox-final-preview">
                  <div className="sandbox-final-preview__head mono">
                    <span>
                      <CheckCircle2 size={13} aria-hidden="true" />{' '}
                      {scenario.finalCardTitle}
                    </span>
                    <span className="sandbox-final-preview__badge">
                      {scenario.finalCardBadge}
                    </span>
                  </div>
                  <div className="sandbox-final-preview__body">
                    {scenario.finalCardBody}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
