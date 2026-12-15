import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { simulateScaledSoftmax } from '../engine/attentionMath';
import {
  SCALED_SOFTMAX_BASE_SCORES,
  SCALED_SOFTMAX_TOKENS,
} from '../data/attentionData';

export function ScaledSoftmaxVisual() {
  const [dk, setDk] = useState(64);
  const [applyScaling, setApplyScaling] = useState(true);

  const sim = useMemo(
    () => simulateScaledSoftmax(SCALED_SOFTMAX_BASE_SCORES, dk, applyScaling),
    [dk, applyScaling]
  );

  const isCollapsed = sim.maxWeight > 0.92;

  return (
    <InteractiveFrame
      title="Lab 03 · Why We Divide by √d_k Before Softmax"
      hint="Turn scaling OFF and drag head dimension d_k up to 512 to watch Softmax saturate"
      mission={{
        conceptId: 'attention',
        id: 'attn-softmax',
        goal: 'Turn scaling OFF and increase d_k until Softmax saturates (Peak Attention > 92% with vanishing gradients).',
        completed: !applyScaling && isCollapsed,
        successNote:
          'You triggered Softmax saturation! Without dividing by √d_k, dot-product variance grows linearly with d_k and kills training gradients.',
      }}
    >
      <div className="control-row" style={{ gap: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${applyScaling ? 'btn--blue' : ''}`}
            onClick={() => setApplyScaling(true)}
          >
            Divide by √d_k (ON)
          </button>
          <button
            type="button"
            className={`btn ${!applyScaling ? 'btn--red' : ''}`}
            onClick={() => setApplyScaling(false)}
          >
            No Scaling (OFF)
          </button>
        </div>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Head Dimension (d_k)</span>
            <span className="mono">
              d_k = {dk} (√d_k = {Math.sqrt(dk).toFixed(1)})
            </span>
          </span>
          <input
            type="range"
            min={4}
            max={512}
            step={4}
            value={dk}
            onChange={(e) => setDk(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Peak Attention</div>
          <div
            className="metric-cell__val"
            style={{
              color: isCollapsed ? 'var(--accent-red)' : 'var(--accent-green)',
            }}
          >
            {(sim.maxWeight * 100).toFixed(1)}%
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Entropy (bits)</div>
          <div className="metric-cell__val">{sim.entropy.toFixed(2)}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Gradient Health</div>
          <div
            className="metric-cell__val"
            style={{
              fontSize: '0.88rem',
              color: isCollapsed ? 'var(--accent-red)' : 'var(--accent-green)',
            }}
          >
            {isCollapsed ? 'Saturated (vanishing!)' : 'Smooth & trainable'}
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Softmax Distribution Over Candidate Keys</span>
          <span className="mono">
            {applyScaling ? 'softmax(Q·K / √d_k)' : 'softmax(Q·K)'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
          {SCALED_SOFTMAX_TOKENS.map((tok, idx) => {
            const prob = sim.weights[idx];
            const pct = prob * 100;
            return (
              <div
                key={tok}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '76px 96px 1fr 56px',
                  gap: '0.65rem',
                  alignItems: 'center',
                }}
              >
                <strong style={{ fontSize: '0.86rem' }}>{tok}</strong>
                <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                  logit {sim.effectiveLogits[idx].toFixed(2)}
                </span>
                <div
                  style={{
                    height: '16px',
                    background: 'var(--bg-subtle)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(1, pct)}%`,
                      background: isCollapsed
                        ? 'var(--accent-red)'
                        : 'var(--accent-blue)',
                      transition: 'width 140ms ease',
                    }}
                  />
                </div>
                <span className="mono" style={{ fontSize: '0.78rem', textAlign: 'right', fontWeight: 600 }}>
                  {pct.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </InteractiveFrame>
  );
}
