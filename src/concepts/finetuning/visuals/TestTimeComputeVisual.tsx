import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  simulateTestTimeCompute,
  type TaskDifficulty,
} from '../engine/finetuneMath';

export function TestTimeComputeVisual() {
  const [difficulty, setDifficulty] = useState<TaskDifficulty>('hard-bug');
  const [thinkingTokens, setThinkingTokens] = useState(1600);

  const sim = useMemo(
    () => simulateTestTimeCompute(thinkingTokens, difficulty),
    [thinkingTokens, difficulty]
  );

  return (
    <InteractiveFrame
      title="Lab 03 · Reasoning Models & Test-Time Compute (Thinking Budget)"
      hint="Adjust the thinking-token budget on a Trivial vs. Hard Debugging task to see the accuracy/cost curve"
      mission={{
        conceptId: 'finetuning',
        id: 'ft-reasoning',
        goal: 'On the Hard Debugging task, dial Thinking Budget into the sweet spot where accuracy reaches >= 80% while keeping latency under 35s.',
        completed:
          difficulty === 'hard-bug' &&
          sim.accuracyPct >= 80 &&
          sim.latencySec < 35,
        successNote:
          'Sweet spot found! Test-time compute shines on verifiable hard tasks (debugging, math, architecture), while trivial classification should use 0 thinking tokens.',
      }}
    >
      <div className="control-row" style={{ gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${difficulty === 'hard-bug' ? 'btn--blue' : ''}`}
            onClick={() => setDifficulty('hard-bug')}
          >
            Hard Multi-File Race Condition
          </button>
          <button
            type="button"
            className={`btn ${difficulty === 'trivial' ? 'btn--active' : ''}`}
            onClick={() => setDifficulty('trivial')}
          >
            Trivial Sentiment Label
          </button>
        </div>

        <label className="slider-group" style={{ marginLeft: 'auto', minWidth: '210px' }}>
          <span className="slider-group__header">
            <span>Thinking Token Budget</span>
            <span className="mono">{thinkingTokens.toLocaleString()} tok</span>
          </span>
          <input
            type="range"
            min={0}
            max={6000}
            step={200}
            value={thinkingTokens}
            onChange={(e) => setThinkingTokens(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Task Accuracy</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                sim.accuracyPct >= 80
                  ? 'var(--accent-green)'
                  : sim.accuracyPct >= 65
                  ? 'var(--accent-amber)'
                  : 'var(--accent-red)',
            }}
          >
            {sim.accuracyPct}%
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Est. Wait Time</div>
          <div className="metric-cell__val">{sim.latencySec}s</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Relative Cost</div>
          <div className="metric-cell__val">{sim.relativeCostX}×</div>
        </div>
      </div>

      <div className="panel panel--white" style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
        <strong>Budget Verdict:</strong> {sim.verdict}
      </div>
    </InteractiveFrame>
  );
}
