import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { GEN_UI_PAYLOAD, RAW_MARKDOWN_RESPONSE } from '../data/streamData';

export function GenerativeUiVisual() {
  const [mode, setMode] = useState<'markdown' | 'genui'>('markdown');
  const [rolledBack, setRolledBack] = useState(false);

  return (
    <InteractiveFrame
      title="Lab 03 · Raw Markdown Wall vs. Typed Generative UI"
      hint="Toggle Generative UI mode and trigger the interactive action rendered from the LLM's typed payload"
      mission={{
        conceptId: 'streaming',
        id: 'stream-genui',
        goal: 'Switch to Typed Generative UI mode and click "Trigger Rollback to v2.40.9" to experience actionable AI UX.',
        completed: mode === 'genui' && rolledBack,
        successNote:
          'That is Generative UI! Instead of making users copy-paste commands from a wall of markdown, the LLM emits a typed component payload wired directly to your design system.',
      }}
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${mode === 'markdown' ? 'btn--active' : ''}`}
          onClick={() => setMode('markdown')}
        >
          Classic Chat (Raw Markdown)
        </button>
        <button
          type="button"
          className={`btn ${mode === 'genui' ? 'btn--blue' : ''}`}
          onClick={() => setMode('genui')}
        >
          Generative UI (Typed Component)
        </button>
      </div>

      {mode === 'markdown' ? (
        <div className="panel panel--white">
          <div className="panel__kicker">
            <span>Rendered Chat Bubble (Text-Only)</span>
            <span className="mono">High friction — user must switch tabs</span>
          </div>
          <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--ink-secondary)' }}>
            {RAW_MARKDOWN_RESPONSE}
          </div>
        </div>
      ) : (
        <div className="split-2">
          <div className="panel panel--white">
            <div className="panel__kicker">
              <span>LLM Emitted Typed Payload</span>
              <span className="mono">Constrained JSON</span>
            </div>
            <div className="code-block" style={{ margin: '0.4rem 0 0', fontSize: '0.74rem' }}>
              {JSON.stringify(GEN_UI_PAYLOAD, null, 2)}
            </div>
          </div>

          <div className={`panel ${rolledBack ? 'panel--green' : 'panel--red'}`}>
            <div className="panel__kicker">
              <span>Rendered React Component</span>
              <span className="mono">&lt;DeploymentAlertCard /&gt;</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.35rem' }}>
              {GEN_UI_PAYLOAD.props.service} ·{' '}
              {rolledBack
                ? GEN_UI_PAYLOAD.props.rollbackTarget
                : GEN_UI_PAYLOAD.props.currentVersion}
            </div>
            <div className="mono" style={{ fontSize: '0.82rem', marginBottom: '0.45rem' }}>
              5xx Rate:{' '}
              <strong>
                {rolledBack ? '0.14% (Recovered)' : `${GEN_UI_PAYLOAD.props.errorRatePct}% (Spike)`}
              </strong>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginBottom: '0.85rem' }}>
              {GEN_UI_PAYLOAD.props.rootCause}
            </div>

            {rolledBack ? (
              <div
                className="mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--accent-green)',
                }}
              >
                <CheckCircle2 size={15} /> Rollback to {GEN_UI_PAYLOAD.props.rollbackTarget} completed
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--red"
                onClick={() => setRolledBack(true)}
              >
                <RotateCcw size={14} /> Trigger Rollback to {GEN_UI_PAYLOAD.props.rollbackTarget}
              </button>
            )}
          </div>
        </div>
      )}
    </InteractiveFrame>
  );
}
