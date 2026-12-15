import { useState } from 'react';
import { BookOpen, AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { OPEN_BOOK_SCENARIOS } from '../data/ragData';

export function OpenBookCompareVisual() {
  const [scenarioId, setScenarioId] = useState(OPEN_BOOK_SCENARIOS[0].id);
  const [mode, setMode] = useState<'compare' | 'closed' | 'rag'>('compare');

  const scenario =
    OPEN_BOOK_SCENARIOS.find((s) => s.id === scenarioId) ??
    OPEN_BOOK_SCENARIOS[0];

  return (
    <InteractiveFrame
      title="Lab 01 · Closed-Book LLM vs. RAG"
      hint="Pick a private/recent question and compare how both respond"
    >
      <div className="control-row">
        {OPEN_BOOK_SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === scenario.id ? 'btn--active' : ''}`}
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
          </button>
        ))}

        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.35rem' }}>
          <button
            type="button"
            className={`btn ${mode === 'compare' ? 'btn--blue' : ''}`}
            onClick={() => setMode('compare')}
          >
            Side-by-Side
          </button>
          <button
            type="button"
            className={`btn ${mode === 'closed' ? 'btn--red' : ''}`}
            onClick={() => setMode('closed')}
          >
            Closed-Book Only
          </button>
          <button
            type="button"
            className={`btn ${mode === 'rag' ? 'btn--active' : ''}`}
            onClick={() => setMode('rag')}
          >
            RAG Only
          </button>
        </div>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>User Question</span>
          <span className="mono">runtime query</span>
        </div>
        <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
          “{scenario.question}”
        </div>
      </div>

      <div className={mode === 'compare' ? 'split-2' : ''}>
        {(mode === 'compare' || mode === 'closed') && (
          <div className="panel panel--red">
            <div className="panel__kicker">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-red)' }}>
                <AlertTriangle size={14} /> Plain LLM (Closed-Book)
              </span>
              <span className="mono">weights only</span>
            </div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-primary)' }}>
              {scenario.closedBookAnswer}
            </p>
            <div
              style={{
                marginTop: '0.75rem',
                paddingTop: '0.65rem',
                borderTop: '1px solid rgba(224, 46, 30, 0.28)',
                fontSize: '0.82rem',
                color: 'var(--accent-red)',
                fontWeight: 600,
              }}
            >
              Why it failed: {scenario.closedBookFlaw}
            </div>
          </div>
        )}

        {(mode === 'compare' || mode === 'rag') && (
          <div className="panel panel--green">
            <div className="panel__kicker">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-green)' }}>
                <BookOpen size={14} /> RAG Pipeline (Open-Book)
              </span>
              <span className="mono">
                sim {scenario.similarityScore.toFixed(2)}
              </span>
            </div>

            <div
              style={{
                background: 'var(--bg-canvas)',
                border: '1px solid var(--accent-green)',
                padding: '0.65rem 0.75rem',
                marginBottom: '0.8rem',
                fontSize: '0.82rem',
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--accent-blue)',
                  fontWeight: 600,
                  marginBottom: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <FileText size={12} /> RETRIEVED [1] · {scenario.retrievedSource}
              </div>
              <span style={{ color: 'var(--ink-secondary)' }}>
                “{scenario.retrievedChunk}”
              </span>
            </div>

            <p style={{ fontSize: '0.94rem', color: 'var(--ink-primary)' }}>
              {scenario.ragAnswer}
            </p>

            <div
              style={{
                marginTop: '0.75rem',
                paddingTop: '0.65rem',
                borderTop: '1px solid rgba(11, 138, 85, 0.25)',
                fontSize: '0.82rem',
                color: 'var(--accent-green)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <CheckCircle2 size={14} /> Grounded in retrieved evidence with verifiable citation [1].
            </div>
          </div>
        )}
      </div>
    </InteractiveFrame>
  );
}
