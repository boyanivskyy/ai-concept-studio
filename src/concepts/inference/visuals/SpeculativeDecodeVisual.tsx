import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeSpeculativeSpeedup } from '../engine/inferenceMath';

const DRAFT_TOKENS = ['return', 'response', '.json', '();', '// done'];

export function SpeculativeDecodeVisual() {
  const [draftCount, setDraftCount] = useState(4);
  const [acceptRate, setAcceptRate] = useState(80);

  const sim = useMemo(
    () => computeSpeculativeSpeedup(draftCount, acceptRate),
    [draftCount, acceptRate]
  );

  const acceptedCount = Math.min(
    draftCount,
    Math.round((draftCount * acceptRate) / 100)
  );

  return (
    <InteractiveFrame
      title="Lab 02 · Speculative Decoding (2–3× Lossless Speedup)"
      hint="Adjust draft length and acceptance rate — watch a tiny draft model feed 1 parallel verification pass"
      mission={{
        conceptId: 'inference',
        id: 'inf-speculative',
        goal: 'Tune Draft Length and Acceptance Rate so Speculative Decoding achieves at least a 2.4× lossless speedup.',
        completed: sim.netSpeedupX >= 2.4,
        successNote:
          '2.4×+ lossless speedup! Because checking 4–5 tokens in parallel costs almost the same memory bandwidth as generating 1 token, Speculative Decoding accelerates output with mathematically identical quality.',
      }}
    >
      <div className="split-2" style={{ marginBottom: '1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>Draft Tokens per Step (γ)</span>
            <span className="mono">{draftCount} tokens</span>
          </span>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={draftCount}
            onChange={(e) => setDraftCount(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Target Acceptance Rate (α)</span>
            <span className="mono">{acceptRate}%</span>
          </span>
          <input
            type="range"
            min={40}
            max={95}
            step={5}
            value={acceptRate}
            onChange={(e) => setAcceptRate(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Tokens / Target Pass</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {sim.expectedTokensPerPass} tok
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Net Speedup</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-green)' }}>
            {sim.netSpeedupX}× faster
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Output Quality</div>
          <div className="metric-cell__val" style={{ fontSize: '0.88rem' }}>
            100% Identical
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Single Parallel Verification Pass (70B Target Model)</span>
          <span className="mono">1 GPU memory read → {acceptedCount + 1} tokens emitted</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.5rem' }}>
          {DRAFT_TOKENS.slice(0, draftCount).map((tok, i) => {
            const ok = i < acceptedCount;
            return (
              <span
                key={tok}
                className="mono"
                style={{
                  padding: '0.35rem 0.6rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: `1px solid ${ok ? 'var(--accent-green)' : 'var(--accent-red)'}`,
                  background: ok ? 'var(--accent-green-soft)' : 'var(--accent-red-soft)',
                  color: ok ? 'var(--accent-green)' : 'var(--accent-red)',
                }}
              >
                {ok ? '✓ ' : '✕ '}
                {tok}
              </span>
            );
          })}
          <span
            className="mono"
            style={{
              padding: '0.35rem 0.6rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              border: '1px solid var(--accent-blue)',
              background: 'var(--accent-blue-soft)',
              color: 'var(--accent-blue)',
            }}
          >
            +1 target token
          </span>
        </div>
      </div>
    </InteractiveFrame>
  );
}
