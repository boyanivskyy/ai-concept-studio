import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computePassMetrics } from '../engine/evalMath';

export function PassAtKVisual() {
  const [singleTryPct, setSingleTryPct] = useState(75);
  const [k, setK] = useState(5);

  const metrics = useMemo(
    () => computePassMetrics(singleTryPct, k),
    [singleTryPct, k]
  );

  return (
    <InteractiveFrame
      title="Lab 04 · pass@k (Best-of-k Demos) vs. pass^k (Production Consistency)"
      hint="Compare how a 75%-accurate feature looks impressive on pass@5 yet fails 76% of the time on pass^5"
    >
      <div className="split-2" style={{ marginBottom: '1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>Single-Run Success Rate (p)</span>
            <span className="mono">{singleTryPct}%</span>
          </span>
          <input
            type="range"
            min={30}
            max={99}
            step={1}
            value={singleTryPct}
            onChange={(e) => setSingleTryPct(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Number of Runs / Steps (k)</span>
            <span className="mono">k = {k}</span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="split-2">
        <div className="panel panel--blue">
          <div className="panel__kicker">
            <span>pass@{k} · At least 1 success in {k} tries</span>
            <span className="mono">1 − (1 − p)^k</span>
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
            {metrics.passAtK.toFixed(1)}%
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.3rem' }}>
            Useful when a verifier exists (e.g. generate {k} code patches and keep the one that passes unit tests).
          </div>
        </div>

        <div className={`panel ${metrics.passPowK < 50 ? 'panel--red' : 'panel--green'}`}>
          <div className="panel__kicker">
            <span>pass^{k} · ALL {k} runs succeed consistently</span>
            <span className="mono">p^k</span>
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
            {metrics.passPowK.toFixed(1)}%
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.3rem' }}>
            What real enterprise users experience across {k} consecutive turns or tasks with no retry button.
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
