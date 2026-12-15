import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { TRIAD_SCENARIOS } from '../data/ragData';

function scoreColor(val: number): string {
  if (val >= 0.85) return 'var(--accent-green)';
  if (val >= 0.55) return 'var(--accent-amber)';
  return 'var(--accent-red)';
}

export function RagTriadVisual() {
  const [scenarioId, setScenarioId] = useState(TRIAD_SCENARIOS[0].id);
  const scenario =
    TRIAD_SCENARIOS.find((s) => s.id === scenarioId) ?? TRIAD_SCENARIOS[0];

  const { contextRelevance, faithfulness, answerRelevance } = scenario.scores;

  return (
    <InteractiveFrame
      title="Lab 07 · The RAG Evaluation Triad & Failure Diagnostics"
      hint="Inspect how each production failure breaks a different edge of the triad"
      mission={{
        conceptId: 'rag',
        id: 'rag-triad',
        goal: 'Inspect a failure scenario where Context Relevance is high (>= 0.80) but Faithfulness breaks (< 0.55) — classic LLM hallucination.',
        completed: contextRelevance >= 0.8 && faithfulness < 0.55,
        successNote:
          'Diagnosed! When retrieval succeeds (high Context Relevance) but Faithfulness drops, the bug is in generation/prompting, not your vector DB.',
      }}
    >
      <div className="control-row">
        {TRIAD_SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${
              item.id === scenario.id
                ? item.status === 'healthy'
                  ? 'btn--active'
                  : 'btn--red'
                : ''
            }`}
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="split-2" style={{ alignItems: 'center' }}>
        {/* SVG Triad Diagram */}
        <div className="panel panel--white" style={{ padding: '0.75rem' }}>
          <svg
            viewBox="0 0 380 300"
            role="img"
            aria-label="RAG Triad evaluation diagram"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {/* Edge 1: Query <-> Context (Context Relevance) */}
            <line
              x1={190}
              y1={48}
              x2={74}
              y2={236}
              stroke={scoreColor(contextRelevance)}
              strokeWidth={contextRelevance < 0.55 ? 4 : 2.5}
              strokeDasharray={contextRelevance < 0.55 ? '6 4' : undefined}
            />
            {/* Edge 2: Context <-> Answer (Faithfulness) */}
            <line
              x1={74}
              y1={236}
              x2={306}
              y2={236}
              stroke={scoreColor(faithfulness)}
              strokeWidth={faithfulness < 0.55 ? 4 : 2.5}
              strokeDasharray={faithfulness < 0.55 ? '6 4' : undefined}
            />
            {/* Edge 3: Query <-> Answer (Answer Relevance) */}
            <line
              x1={190}
              y1={48}
              x2={306}
              y2={236}
              stroke={scoreColor(answerRelevance)}
              strokeWidth={answerRelevance < 0.55 ? 4 : 2.5}
              strokeDasharray={answerRelevance < 0.55 ? '6 4' : undefined}
            />

            {/* Edge Score Pills */}
            <g transform="translate(86, 132)">
              <rect x={-52} y={-18} width={104} height={34} fill="var(--bg-canvas)" stroke={scoreColor(contextRelevance)} strokeWidth={1.5} />
              <text x={0} y={-3} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="var(--ink-secondary)">
                CONTEXT REL.
              </text>
              <text x={0} y={11} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="700" fill={scoreColor(contextRelevance)}>
                {contextRelevance.toFixed(2)}
              </text>
            </g>

            <g transform="translate(294, 132)">
              <rect x={-52} y={-18} width={104} height={34} fill="var(--bg-canvas)" stroke={scoreColor(answerRelevance)} strokeWidth={1.5} />
              <text x={0} y={-3} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="var(--ink-secondary)">
                ANSWER REL.
              </text>
              <text x={0} y={11} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="700" fill={scoreColor(answerRelevance)}>
                {answerRelevance.toFixed(2)}
              </text>
            </g>

            <g transform="translate(190, 260)">
              <rect x={-58} y={-16} width={116} height={34} fill="var(--bg-canvas)" stroke={scoreColor(faithfulness)} strokeWidth={1.5} />
              <text x={0} y={-1} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="var(--ink-secondary)">
                FAITHFULNESS
              </text>
              <text x={0} y={13} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="700" fill={scoreColor(faithfulness)}>
                {faithfulness.toFixed(2)}
              </text>
            </g>

            {/* Nodes */}
            <g transform="translate(190, 40)">
              <rect x={-48} y={-16} width={96} height={30} fill="var(--chrome-bar-bg)" stroke="var(--border-strong)" strokeWidth={1} />
              <text x={0} y={4} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="600" fill="var(--chrome-bar-ink)">
                QUERY
              </text>
            </g>

            <g transform="translate(74, 236)">
              <rect x={-54} y={-15} width={108} height={30} fill="var(--accent-blue)" />
              <text x={0} y={4} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="600" fill="#ffffff">
                CONTEXT
              </text>
            </g>

            <g transform="translate(306, 236)">
              <rect x={-52} y={-15} width={104} height={30} fill="var(--chrome-bar-bg)" stroke="var(--border-strong)" strokeWidth={1} />
              <text x={0} y={4} textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="600" fill="var(--chrome-bar-ink)">
                ANSWER
              </text>
            </g>
          </svg>
        </div>

        {/* Trace & Diagnosis */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          <div className="panel panel--white">
            <div className="panel__kicker">
              <span>Execution Trace</span>
              <span className="mono">{scenario.failingLeg}</span>
            </div>
            <div style={{ fontSize: '0.84rem', display: 'grid', gap: '0.45rem' }}>
              <div>
                <strong>Query:</strong> {scenario.query}
              </div>
              <div>
                <strong>Retrieved:</strong> “{scenario.retrieved}”
              </div>
              <div>
                <strong>Generated:</strong> “{scenario.generated}”
              </div>
            </div>
          </div>

          <div
            className={`panel ${
              scenario.status === 'healthy' ? 'panel--green' : 'panel--red'
            }`}
          >
            <div className="panel__kicker">
              <span>Diagnosis</span>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
              {scenario.diagnosis}
            </p>
            <div
              style={{
                marginTop: '0.55rem',
                paddingTop: '0.55rem',
                borderTop: '1px solid rgba(11,11,12,0.12)',
                fontSize: '0.84rem',
              }}
            >
              <strong>Engineering Fix:</strong> {scenario.fix}
            </div>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
