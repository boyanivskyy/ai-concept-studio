import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { AGENT_PATTERNS } from '../data/agentsData';

export function MultiAgentPatternsVisual() {
  const [patternId, setPatternId] = useState(AGENT_PATTERNS[0].id);
  const pattern =
    AGENT_PATTERNS.find((p) => p.id === patternId) ?? AGENT_PATTERNS[0];

  const nodeMap = new Map(pattern.nodes.map((n) => [n.id, n]));

  return (
    <InteractiveFrame
      title="Lab 05 · Agent & Multi-Agent Architecture Topologies"
      hint="Compare control flow, token cost, and when NOT to over-engineer"
    >
      <div className="control-row">
        {AGENT_PATTERNS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === pattern.id ? 'btn--blue' : ''}`}
            onClick={() => setPatternId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="split-2" style={{ alignItems: 'center' }}>
        <div className="panel panel--white" style={{ padding: '0.75rem' }}>
          <svg
            viewBox="0 0 400 160"
            role="img"
            aria-label={`${pattern.label} topology diagram`}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              background: 'var(--bg-svg)',
              border: '1px solid var(--border-light)',
            }}
          >
            {pattern.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const offset = idx % 2 === 0 ? -10 : 10;
              const isBidirectional = pattern.edges.some(
                (e) => e.from === edge.to && e.to === edge.from
              );
              const y1 = from.y + (isBidirectional ? offset : 0);
              const y2 = to.y + (isBidirectional ? offset : 0);
              const midX = (from.x + to.x) / 2;
              const midY = (y1 + y2) / 2;

              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={from.x}
                    y1={y1}
                    x2={to.x}
                    y2={y2}
                    stroke={idx === 0 ? 'var(--accent-blue)' : 'var(--ink-muted)'}
                    strokeWidth={1.8}
                    strokeDasharray={idx === 1 && isBidirectional ? '4 3' : undefined}
                  />
                  {edge.label && (
                    <text
                      x={midX}
                      y={midY + (offset < 0 ? -5 : 13)}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="IBM Plex Mono"
                      fill="var(--ink-secondary)"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}

            {pattern.nodes.map((node) => (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <rect
                  x={-50}
                  y={-16}
                  width={100}
                  height={32}
                  fill={node.accent ? 'var(--accent-blue)' : 'var(--chrome-bar-bg)'}
                  stroke={node.accent ? 'var(--accent-blue)' : 'var(--border-strong)'}
                  strokeWidth={1.2}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="IBM Plex Mono"
                  fontWeight="600"
                  fill={node.accent ? '#ffffff' : 'var(--chrome-bar-ink)'}
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div className="metric-strip" style={{ marginBottom: 0 }}>
            <div className="metric-cell">
              <div className="metric-cell__label">Complexity</div>
              <div className="metric-cell__val" style={{ fontSize: '0.92rem' }}>
                {pattern.complexity}
              </div>
            </div>
            <div className="metric-cell">
              <div className="metric-cell__label">Token Cost</div>
              <div className="metric-cell__val" style={{ fontSize: '0.92rem' }}>
                {pattern.tokenCost}
              </div>
            </div>
            <div className="metric-cell">
              <div className="metric-cell__label">Latency</div>
              <div className="metric-cell__val" style={{ fontSize: '0.92rem' }}>
                {pattern.latency}
              </div>
            </div>
          </div>

          <div className="panel panel--green">
            <div className="panel__kicker">
              <span style={{ color: 'var(--accent-green)' }}>Best For</span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
              {pattern.whenToUse}
            </p>
          </div>

          <div className="panel panel--amber">
            <div className="panel__kicker">
              <span style={{ color: 'var(--accent-amber)' }}>Avoid When</span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
              {pattern.avoidWhen}
            </p>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
