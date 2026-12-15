import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { STRATEGY_SCENARIOS } from '../data/finetuneData';

function fitColor(fit: 'High' | 'Medium' | 'Low'): string {
  if (fit === 'High') return 'var(--accent-green)';
  if (fit === 'Medium') return 'var(--accent-amber)';
  return 'var(--accent-red)';
}

export function BuildStrategyVisual() {
  const [scenarioId, setScenarioId] = useState(STRATEGY_SCENARIOS[0].id);
  const scenario =
    STRATEGY_SCENARIOS.find((s) => s.id === scenarioId) ?? STRATEGY_SCENARIOS[0];

  return (
    <InteractiveFrame
      title="Lab 01 · Prompting vs. RAG vs. Fine-Tuning Decision Matrix"
      hint="Test 4 real engineering scenarios to see when fine-tuning actually beats prompting and RAG"
      mission={{
        conceptId: 'finetuning',
        id: 'ft-strategy',
        goal: 'Find a scenario where Fine-Tuning (LoRA) is the recommended winner over both Prompting and RAG.',
        completed: scenario.recommended === 'Fine-Tuning (LoRA)',
        successNote:
          'Rule of thumb: use RAG for changing knowledge/facts, and Fine-Tuning for teaching consistent style, strict DSL syntax, or distilling high-volume tasks onto tiny fast models.',
      }}
    >
      <div className="control-row">
        {STRATEGY_SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === scenario.id ? 'btn--active' : ''}`}
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Engineering Scenario</span>
          <span className="mono" style={{ color: 'var(--accent-green)' }}>
            Best Fit: {scenario.recommended}
          </span>
        </div>
        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{scenario.problem}</div>
      </div>

      <div className="split-3" style={{ marginBottom: '1rem' }}>
        {(
          [
            ['Prompting', scenario.scores.prompting],
            ['RAG', scenario.scores.rag],
            ['Fine-Tuning (LoRA)', scenario.scores.finetuning],
          ] as const
        ).map(([name, info]) => (
          <div
            key={name}
            className={`panel ${
              scenario.recommended === name ? 'panel--green' : ''
            }`}
          >
            <div className="panel__kicker">
              <span>{name}</span>
              <span className="mono" style={{ color: fitColor(info.fit) }}>
                {info.fit}
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {info.note}
            </div>
          </div>
        ))}
      </div>

      <div className="split-2">
        <div className="panel panel--blue" style={{ fontSize: '0.84rem' }}>
          <strong>Why {scenario.recommended} wins:</strong> {scenario.why}
        </div>
        <div className="panel panel--amber" style={{ fontSize: '0.84rem' }}>
          <strong>Common trap:</strong> {scenario.wrongChoiceTrap}
        </div>
      </div>
    </InteractiveFrame>
  );
}
