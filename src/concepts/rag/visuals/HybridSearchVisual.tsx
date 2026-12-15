import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { runHybridSearch } from '../engine/hybridSearch';
import { HYBRID_CORPUS, HYBRID_QUERY_PRESETS } from '../data/ragData';

export function HybridSearchVisual() {
  const [presetId, setPresetId] = useState(HYBRID_QUERY_PRESETS[0].id);
  const [alpha, setAlpha] = useState(0.5);

  const preset =
    HYBRID_QUERY_PRESETS.find((p) => p.id === presetId) ??
    HYBRID_QUERY_PRESETS[0];

  const results = useMemo(
    () => runHybridSearch(preset, HYBRID_CORPUS, alpha),
    [preset, alpha]
  );

  const byBm25 = useMemo(
    () => [...results].sort((a, b) => a.bm25Rank - b.bm25Rank),
    [results]
  );
  const byVector = useMemo(
    () => [...results].sort((a, b) => a.vectorRank - b.vectorRank),
    [results]
  );

  return (
    <InteractiveFrame
      title="Lab 05 · Hybrid Search (BM25 + Vector) & RRF Fusion"
      hint="Switch query types and slide α from Pure Keyword (0.0) to Pure Vector (1.0)"
      mission={{
        conceptId: 'rag',
        id: 'rag-hybrid',
        goal: 'Test an exact-code query and set Fusion Balance α between 0.35 and 0.65 so RRF blends both BM25 and Vector rankings.',
        completed:
          preset.id !== HYBRID_QUERY_PRESETS[0].id &&
          alpha >= 0.35 &&
          alpha <= 0.65,
        successNote:
          'Balanced Hybrid RRF combines exact keyword precision (BM25) with semantic recall (Vectors) without fragile score calibration.',
      }}
    >
      <div className="control-row" style={{ gap: '0.75rem' }}>
        {HYBRID_QUERY_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === preset.id ? 'btn--active' : ''}`}
            onClick={() => setPresetId(item.id)}
          >
            {item.typeLabel}
          </button>
        ))}

        <label
          className="slider-group"
          style={{ marginLeft: 'auto', minWidth: '220px' }}
        >
          <span className="slider-group__header">
            <span>Fusion Balance (α)</span>
            <span className="mono">
              {Math.round((1 - alpha) * 100)}% BM25 / {Math.round(alpha * 100)}% Vec
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Active Query · {preset.typeLabel}</span>
          <span className="mono">k = 60 (RRF constant)</span>
        </div>
        <div className="mono" style={{ fontSize: '0.96rem', fontWeight: 600 }}>
          “{preset.query}”
        </div>
        <div
          style={{
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
            marginTop: '0.35rem',
          }}
        >
          {preset.note}
        </div>
      </div>

      <div className="split-3">
        {/* Column 1: BM25 */}
        <div className="panel">
          <div className="panel__kicker">
            <span>1. BM25 Lexical</span>
            <span className="mono">exact tokens</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {byBm25.map((item) => (
              <div
                key={`bm25-${item.doc.id}`}
                style={{
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  padding: '0.5rem 0.6rem',
                  opacity: item.bm25Score === 0 ? 0.5 : 1,
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: '0.7rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <strong>#{item.bm25Rank} · {item.doc.id}</strong>
                  <span>{item.bm25Score.toFixed(2)}</span>
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                  {item.doc.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Vector */}
        <div className="panel">
          <div className="panel__kicker">
            <span>2. Dense Vector</span>
            <span className="mono">cosine sim</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {byVector.map((item) => (
              <div
                key={`vec-${item.doc.id}`}
                style={{
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  padding: '0.5rem 0.6rem',
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: '0.7rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--accent-blue)',
                  }}
                >
                  <strong>#{item.vectorRank} · {item.doc.id}</strong>
                  <span>{item.vectorScore.toFixed(2)}</span>
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                  {item.doc.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3: Fused RRF */}
        <div className="panel panel--blue">
          <div className="panel__kicker">
            <span style={{ color: 'var(--accent-blue)' }}>3. Fused RRF Result</span>
            <span className="mono">final rank</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {results.map((item) => {
              const delta = item.rankDeltaVsVector;
              return (
                <div
                  key={`rrf-${item.doc.id}`}
                  style={{
                    background: 'var(--bg-canvas)',
                    border:
                      item.finalRank === 1
                        ? '2px solid var(--accent-blue)'
                        : '1px solid var(--border-mid)',
                    padding: '0.5rem 0.6rem',
                  }}
                >
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.7rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <strong>
                      #{item.finalRank} · {item.doc.id}
                    </strong>
                    <span>
                      {delta !== 0 && (
                        <span
                          style={{
                            marginRight: '0.4rem',
                            fontWeight: 700,
                            color:
                              delta > 0
                                ? 'var(--accent-green)'
                                : 'var(--accent-red)',
                          }}
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </span>
                      )}
                      {item.rrfScore.toFixed(4)}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                    {item.doc.title}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
