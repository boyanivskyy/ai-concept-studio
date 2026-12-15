import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  simulateTraceWaterfall,
  type TraceOptimizations,
} from '../engine/evalMath';

const STAGE_COLOR = {
  retrieval: 'var(--accent-blue)',
  tool: 'var(--accent-amber)',
  'llm-prefill': 'var(--accent-red)',
  'llm-decode': 'var(--accent-green)',
};

export function TraceWaterfallVisual() {
  const [opts, setOpts] = useState<TraceOptimizations>({
    promptCaching: false,
    parallelRetrieval: false,
    smallerRerankTopK: false,
  });

  const trace = useMemo(() => simulateTraceWaterfall(opts), [opts]);

  return (
    <InteractiveFrame
      title="Lab 03 · Distributed Trace Waterfall (Latency & Cost Debugger)"
      hint="Toggle production optimizations ON to watch TTFT drop from ~2.0s to under 700ms"
      mission={{
        conceptId: 'evals',
        id: 'evals-trace',
        goal: 'Optimize the pipeline until Time-To-First-Token (TTFT) drops below 700ms.',
        completed: trace.ttftMs < 700,
        successNote:
          'TTFT under 700ms! Tracing exposes the true critical path — Prompt Caching + Parallel Retrieval + Lean Reranking cut perceived wait time by ~70%.',
      }}
    >
      <div className="split-3" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className={`btn ${opts.promptCaching ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setOpts((o) => ({ ...o, promptCaching: !o.promptCaching }))
          }
        >
          <span>Prompt Caching</span>
          <span className="mono">{opts.promptCaching ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${opts.parallelRetrieval ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setOpts((o) => ({ ...o, parallelRetrieval: !o.parallelRetrieval }))
          }
        >
          <span>Parallel BM25 + Vec</span>
          <span className="mono">{opts.parallelRetrieval ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${opts.smallerRerankTopK ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setOpts((o) => ({ ...o, smallerRerankTopK: !o.smallerRerankTopK }))
          }
        >
          <span>Rerank Top-15 (not 60)</span>
          <span className="mono">{opts.smallerRerankTopK ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">TTFT (First Token)</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                trace.ttftMs < 700
                  ? 'var(--accent-green)'
                  : trace.ttftMs < 1300
                  ? 'var(--accent-amber)'
                  : 'var(--accent-red)',
            }}
          >
            {trace.ttftMs} ms
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Total E2E Time</div>
          <div className="metric-cell__val">{trace.totalMs} ms</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Cost / 1,000 Reqs</div>
          <div className="metric-cell__val">
            ${(trace.totalCostUsd * 1000).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Span Waterfall Timeline</span>
          <span className="mono">Slowest span: {trace.bottleneckLabel}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
          {trace.spans.map((span) => {
            const leftPct = (span.startMs / trace.totalMs) * 100;
            const widthPct = Math.max(2, (span.durationMs / trace.totalMs) * 100);
            return (
              <div key={span.id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.76rem',
                    marginBottom: '0.2rem',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{span.label}</span>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                    {span.durationMs} ms
                  </span>
                </div>
                <div
                  style={{
                    height: '16px',
                    background: 'var(--bg-subtle)',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `${leftPct.toFixed(1)}%`,
                      width: `${widthPct.toFixed(1)}%`,
                      height: '100%',
                      background: STAGE_COLOR[span.stage],
                      transition: 'all 180ms ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </InteractiveFrame>
  );
}
