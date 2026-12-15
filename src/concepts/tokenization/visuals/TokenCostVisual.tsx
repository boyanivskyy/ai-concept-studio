import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeTokenCost } from '../engine/tokenMath';
import { PRICING_TIERS } from '../data/tokenData';

export function TokenCostVisual() {
  const [tierId, setTierId] = useState(PRICING_TIERS[1].id);
  const [inputTokens, setInputTokens] = useState(6000);
  const [outputTokens, setOutputTokens] = useState(1200);
  const [cacheHitPct, setCacheHitPct] = useState(75);
  const [requestsPerDay, setRequestsPerDay] = useState(5000);

  const tier = PRICING_TIERS.find((t) => t.id === tierId) ?? PRICING_TIERS[1];

  const est = useMemo(
    () =>
      computeTokenCost(
        inputTokens,
        outputTokens,
        cacheHitPct,
        requestsPerDay,
        tier
      ),
    [inputTokens, outputTokens, cacheHitPct, requestsPerDay, tier]
  );

  return (
    <InteractiveFrame
      title="Lab 04 · Token Unit Economics (Why Output Tokens Cost 4× More)"
      hint="Adjust input/output tokens and Prompt Cache hit rate to see monthly production spend"
    >
      <div className="control-row">
        {PRICING_TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn ${t.id === tier.id ? 'btn--active' : ''}`}
            onClick={() => setTierId(t.id)}
          >
            {t.label} (${t.inputPer1M} in / ${t.outputPer1M} out per 1M)
          </button>
        ))}
      </div>

      <div className="split-2" style={{ marginBottom: '1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>Input Tokens / Req</span>
            <span className="mono">{inputTokens.toLocaleString()}</span>
          </span>
          <input
            type="range"
            min={500}
            max={32000}
            step={500}
            value={inputTokens}
            onChange={(e) => setInputTokens(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Output Tokens / Req (incl. Thinking)</span>
            <span className="mono">{outputTokens.toLocaleString()}</span>
          </span>
          <input
            type="range"
            min={100}
            max={6000}
            step={100}
            value={outputTokens}
            onChange={(e) => setOutputTokens(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Prompt Cache Hit Rate</span>
            <span className="mono">{cacheHitPct}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={95}
            step={5}
            value={cacheHitPct}
            onChange={(e) => setCacheHitPct(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Requests / Day</span>
            <span className="mono">{requestsPerDay.toLocaleString()}</span>
          </span>
          <input
            type="range"
            min={500}
            max={50000}
            step={500}
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Monthly Spend</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            ${est.totalMonthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Output Share of Bill</div>
          <div
            className="metric-cell__val"
            style={{
              color: est.outputSharePct > 65 ? 'var(--accent-red)' : 'var(--ink-primary)',
            }}
          >
            {est.outputSharePct}%
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Saved by Caching / Mo</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-green)' }}>
            ${est.savingsFromCacheMonthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      <div className="panel panel--white" style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
        <strong>Why output tokens cost 3–5× more:</strong> Input tokens are processed in parallel during <em>Prefill</em> (high GPU utilization). Output tokens are generated one-by-one during <em>Decode</em>, bottlenecked by GPU memory bandwidth — and hidden reasoning/thinking tokens are billed at the output rate!
      </div>
    </InteractiveFrame>
  );
}
