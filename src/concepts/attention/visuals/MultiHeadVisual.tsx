import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { MULTIHEAD_DATA, MULTIHEAD_TOKENS } from '../data/attentionData';

export function MultiHeadVisual() {
  const [headId, setHeadId] = useState(MULTIHEAD_DATA[0].id);
  const [hoveredRow, setHoveredRow] = useState<number | null>(5); // "she"

  const activeHead =
    MULTIHEAD_DATA.find((h) => h.id === headId) ?? MULTIHEAD_DATA[0];

  return (
    <InteractiveFrame
      title="Lab 04 · Multi-Head Attention Heatmap"
      hint="Switch attention heads and hover any row (query token) to inspect its focus"
    >
      <div className="control-row">
        {MULTIHEAD_DATA.map((head) => (
          <button
            key={head.id}
            type="button"
            className={`btn ${head.id === activeHead.id ? 'btn--blue' : ''}`}
            onClick={() => setHeadId(head.id)}
          >
            {head.label}
          </button>
        ))}
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem', overflowX: 'auto' }}>
        <div className="panel__kicker">
          <span>Rows = Query Token · Columns = Key Token</span>
          <span className="mono">{activeHead.specialty}</span>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '0.5rem',
            tableLayout: 'fixed',
            minWidth: '480px',
          }}
        >
          <thead>
            <tr>
              <th style={{ width: '82px', textAlign: 'left', fontSize: '0.7rem', color: 'var(--ink-muted)' }} className="mono">
                Q \ K
              </th>
              {MULTIHEAD_TOKENS.map((tok, cIdx) => (
                <th
                  key={`col-${cIdx}`}
                  className="mono"
                  style={{
                    fontSize: '0.74rem',
                    padding: '0.35rem 0.2rem',
                    color: 'var(--ink-secondary)',
                    fontWeight: 600,
                  }}
                >
                  {tok}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeHead.matrix.map((row, rIdx) => {
              const isHighlighted = hoveredRow === rIdx;
              return (
                <tr
                  key={`row-${rIdx}`}
                  onMouseEnter={() => setHoveredRow(rIdx)}
                  onClick={() => setHoveredRow(rIdx)}
                  style={{
                    cursor: 'pointer',
                    outline: isHighlighted ? '1.5px solid var(--accent-red)' : 'none',
                  }}
                >
                  <td
                    className="mono"
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: isHighlighted ? 700 : 500,
                      color: isHighlighted ? 'var(--accent-red)' : 'var(--ink-primary)',
                      padding: '0.35rem 0.25rem',
                    }}
                  >
                    {MULTIHEAD_TOKENS[rIdx]}
                  </td>
                  {row.map((val, cIdx) => (
                    <td
                      key={`cell-${rIdx}-${cIdx}`}
                      className="mono"
                      style={{
                        textAlign: 'center',
                        fontSize: '0.72rem',
                        padding: '0.45rem 0.15rem',
                        border: '1px solid var(--border-light)',
                        background: `rgba(91, 138, 245, ${Math.min(0.85, val * 1.15).toFixed(2)})`,
                        color: val >= 0.42 ? '#ffffff' : 'var(--ink-primary)',
                        fontWeight: val >= 0.3 ? 700 : 400,
                      }}
                    >
                      {val.toFixed(2)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div className="panel__kicker">
          <span>Head Behavior</span>
          {hoveredRow !== null && (
            <span className="mono">
              inspecting row: “{MULTIHEAD_TOKENS[hoveredRow]}”
            </span>
          )}
        </div>
        <p style={{ fontSize: '0.88rem' }}>{activeHead.description}</p>
      </div>
    </InteractiveFrame>
  );
}
