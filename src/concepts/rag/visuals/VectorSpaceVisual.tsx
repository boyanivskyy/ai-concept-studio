import { useMemo, useState, type MouseEvent } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { rankByCosine, type Vec2 } from '../engine/vectors';
import { QUERY_VECTOR_PRESETS, SEMANTIC_DOCS } from '../data/ragData';

const SVG_SIZE = 380;
const HALF = SVG_SIZE / 2;
const SCALE = 155;

const CLUSTER_COLORS: Record<string, string> = {
  'Auth & Security': 'var(--accent-blue)',
  'Billing & Plans': 'var(--accent-amber)',
  'Database Ops': 'var(--accent-green)',
  'HR Policies': 'var(--ink-primary)',
};

function toSvg(v: Vec2): { cx: number; cy: number } {
  return {
    cx: HALF + v.x * SCALE,
    cy: HALF - v.y * SCALE,
  };
}

export function VectorSpaceVisual() {
  const [presetId, setPresetId] = useState(QUERY_VECTOR_PRESETS[0].id);
  const [customVec, setCustomVec] = useState<Vec2 | null>(null);
  const [topK, setTopK] = useState(3);

  const activePreset =
    QUERY_VECTOR_PRESETS.find((p) => p.id === presetId) ??
    QUERY_VECTOR_PRESETS[0];

  const queryVec = customVec ?? activePreset.vec;

  const ranked = useMemo(
    () => rankByCosine(queryVec, SEMANTIC_DOCS),
    [queryVec]
  );

  const topIds = useMemo(
    () => new Set(ranked.slice(0, topK).map((d) => d.id)),
    [ranked, topK]
  );

  const bestMatch = ranked[0];
  const querySvg = toSvg(queryVec);
  const bestSvg = toSvg(bestMatch.vec);

  function handlePlaneClick(e: MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SVG_SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SVG_SIZE;
    const vx = Math.max(-0.98, Math.min(0.98, (px - HALF) / SCALE));
    const vy = Math.max(-0.98, Math.min(0.98, (HALF - py) / SCALE));
    // Avoid zero vector at exact origin
    if (Math.hypot(vx, vy) < 0.08) return;
    setCustomVec({ x: Number(vx.toFixed(2)), y: Number(vy.toFixed(2)) });
  }

  return (
    <InteractiveFrame
      title="Lab 04 · 2D Semantic Space & Cosine Similarity"
      hint="Pick a query or click anywhere on the coordinate plane to move the query vector"
    >
      <div className="control-row">
        {QUERY_VECTOR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`btn ${
              !customVec && preset.id === presetId ? 'btn--red' : ''
            }`}
            onClick={() => {
              setPresetId(preset.id);
              setCustomVec(null);
            }}
          >
            {preset.label}
          </button>
        ))}

        <label
          className="slider-group"
          style={{ maxWidth: '170px', marginLeft: 'auto' }}
        >
          <span className="slider-group__header">
            <span>Top-K</span>
            <span className="mono">k = {topK}</span>
          </span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="split-2" style={{ alignItems: 'start' }}>
        {/* Interactive Coordinate Plane */}
        <div className="panel panel--white" style={{ padding: '0.75rem' }}>
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            onClick={handlePlaneClick}
            role="img"
            aria-label="Interactive 2D embedding vector space"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              cursor: 'crosshair',
              background: 'var(--bg-svg)',
              border: '1px solid var(--border-light)',
            }}
          >
            {/* Subtle Swiss grid */}
            {[-1, -0.5, 0.5, 1].map((tick) => {
              const p = HALF + tick * SCALE;
              return (
                <g key={tick}>
                  <line
                    x1={p}
                    y1={12}
                    x2={p}
                    y2={SVG_SIZE - 12}
                    stroke="var(--border-light)"
                    strokeWidth={1}
                  />
                  <line
                    x1={12}
                    y1={p}
                    x2={SVG_SIZE - 12}
                    y2={p}
                    stroke="var(--border-light)"
                    strokeWidth={1}
                  />
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={12}
              y1={HALF}
              x2={SVG_SIZE - 12}
              y2={HALF}
              stroke="var(--ink-primary)"
              strokeWidth={1.2}
            />
            <line
              x1={HALF}
              y1={12}
              x2={HALF}
              y2={SVG_SIZE - 12}
              stroke="var(--ink-primary)"
              strokeWidth={1.2}
            />

            {/* Quadrant cluster labels */}
            <text x={SVG_SIZE - 18} y={26} textAnchor="end" fontSize="9.5" fontFamily="IBM Plex Mono" fill="var(--accent-blue)" fontWeight="600">
              AUTH & SECURITY
            </text>
            <text x={18} y={26} textAnchor="start" fontSize="9.5" fontFamily="IBM Plex Mono" fill="var(--accent-amber)" fontWeight="600">
              BILLING & PLANS
            </text>
            <text x={SVG_SIZE - 18} y={SVG_SIZE - 16} textAnchor="end" fontSize="9.5" fontFamily="IBM Plex Mono" fill="var(--accent-green)" fontWeight="600">
              DATABASE OPS
            </text>
            <text x={18} y={SVG_SIZE - 16} textAnchor="start" fontSize="9.5" fontFamily="IBM Plex Mono" fill="var(--ink-primary)" fontWeight="600">
              HR POLICIES
            </text>

            {/* Rays from origin to Top-K matches */}
            {ranked.slice(0, topK).map((doc, idx) => {
              const pt = toSvg(doc.vec);
              return (
                <line
                  key={`ray-${doc.id}`}
                  x1={HALF}
                  y1={HALF}
                  x2={pt.cx}
                  y2={pt.cy}
                  stroke={idx === 0 ? '#1648d8' : '#9aaae2'}
                  strokeWidth={idx === 0 ? 2 : 1.2}
                  strokeDasharray={idx === 0 ? undefined : '4 3'}
                />
              );
            })}

            {/* Query vector ray */}
            <line
              x1={HALF}
              y1={HALF}
              x2={querySvg.cx}
              y2={querySvg.cy}
              stroke="#e02e1e"
              strokeWidth={2.5}
            />

            {/* Connecting dashed chord between Query and #1 Match */}
            <line
              x1={querySvg.cx}
              y1={querySvg.cy}
              x2={bestSvg.cx}
              y2={bestSvg.cy}
              stroke="#e02e1e"
              strokeWidth={1}
              strokeDasharray="3 3"
              opacity={0.6}
            />

            {/* Document Points */}
            {ranked.map((doc) => {
              const pt = toSvg(doc.vec);
              const isTop = topIds.has(doc.id);
              const color = CLUSTER_COLORS[doc.cluster] ?? 'var(--ink-primary)';
              return (
                <g key={doc.id}>
                  {isTop && (
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={10}
                      fill="none"
                      stroke="var(--accent-blue)"
                      strokeWidth={1.5}
                    />
                  )}
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={isTop ? 5.5 : 4}
                    fill={color}
                    opacity={isTop ? 1 : 0.45}
                  />
                  <text
                    x={pt.cx + 8}
                    y={pt.cy + 3}
                    fontSize="9.5"
                    fontFamily="IBM Plex Mono"
                    fontWeight={isTop ? '600' : '400'}
                    fill={isTop ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                  >
                    {doc.id}
                  </text>
                </g>
              );
            })}

            {/* Query Point */}
            <rect
              x={querySvg.cx - 6}
              y={querySvg.cy - 6}
              width={12}
              height={12}
              fill="var(--accent-red)"
              stroke="var(--bg-canvas)"
              strokeWidth={2}
            />
            <text
              x={querySvg.cx + 10}
              y={querySvg.cy - 6}
              fontSize="10"
              fontFamily="IBM Plex Mono"
              fontWeight="700"
              fill="#e02e1e"
            >
              QUERY
            </text>
          </svg>
          <div
            className="mono"
            style={{
              fontSize: '0.72rem',
              color: 'var(--ink-muted)',
              marginTop: '0.5rem',
            }}
          >
            {customVec
              ? `Custom query vector: [${queryVec.x.toFixed(2)}, ${queryVec.y.toFixed(2)}]`
              : `Query: “${activePreset.query}”`}
          </div>
        </div>

        {/* Live Math + Top-K Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="panel panel--blue">
            <div className="panel__kicker">
              <span style={{ color: 'var(--accent-blue)' }}>
                Exact Cosine Math · Query vs. #{1} ({bestMatch.id})
              </span>
              <span className="mono">θ = {bestMatch.angleDeg.toFixed(1)}°</span>
            </div>
            <div className="mono" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
              <div>
                <strong>Q</strong> = [{queryVec.x.toFixed(2)}, {queryVec.y.toFixed(2)}] ·{' '}
                <strong>{bestMatch.id}</strong> = [{bestMatch.vec.x.toFixed(2)},{' '}
                {bestMatch.vec.y.toFixed(2)}]
              </div>
              <div>
                Q · D = ({queryVec.x.toFixed(2)}×{bestMatch.vec.x.toFixed(2)}) + (
                {queryVec.y.toFixed(2)}×{bestMatch.vec.y.toFixed(2)}) ={' '}
                <strong>{bestMatch.dot.toFixed(3)}</strong>
              </div>
              <div>
                ‖Q‖×‖D‖ = {bestMatch.magQuery.toFixed(3)} × {bestMatch.magDoc.toFixed(3)} ={' '}
                <strong>{(bestMatch.magQuery * bestMatch.magDoc).toFixed(3)}</strong>
              </div>
              <div style={{ marginTop: '0.35rem', color: 'var(--accent-blue)', fontWeight: 700 }}>
                cos(θ) = {bestMatch.dot.toFixed(3)} /{' '}
                {(bestMatch.magQuery * bestMatch.magDoc).toFixed(3)} ={' '}
                {bestMatch.cosine.toFixed(3)}
              </div>
            </div>
          </div>

          <div className="panel panel--white">
            <div className="panel__kicker">
              <span>Top-{topK} Retrieved Chunks</span>
              <span className="mono">sorted by cos(θ)</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {ranked.slice(0, topK).map((doc, idx) => (
                <div
                  key={doc.id}
                  style={{
                    paddingBottom: '0.5rem',
                    borderBottom:
                      idx < topK - 1 ? '1px solid var(--border-light)' : 'none',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: '0.5rem',
                    }}
                  >
                    <strong style={{ fontSize: '0.86rem' }}>
                      #{idx + 1} · {doc.id} {doc.label}
                    </strong>
                    <span
                      className="mono"
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: 'var(--accent-blue)',
                      }}
                    >
                      {doc.cosine.toFixed(3)}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    {doc.snippet}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
