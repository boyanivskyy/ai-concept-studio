import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { dotProduct, softmax } from '../engine/attentionMath';
import { QKV_QUERY_PRESETS, QKV_TOKENS } from '../data/attentionData';

export function QkvMatchVisual() {
  const [presetId, setPresetId] = useState(QKV_QUERY_PRESETS[0].id);
  const preset =
    QKV_QUERY_PRESETS.find((p) => p.id === presetId) ?? QKV_QUERY_PRESETS[0];

  const computed = useMemo(() => {
    const scale = Math.sqrt(3); // d_k = 3 for our toy vectors
    const rawScores = QKV_TOKENS.map((t) =>
      dotProduct(preset.queryVec, t.keyVec)
    );
    const scaled = rawScores.map((s) => s / scale);
    const weights = softmax(scaled);

    return QKV_TOKENS.map((token, idx) => ({
      token,
      rawDot: rawScores[idx],
      scaled: scaled[idx],
      weight: weights[idx],
    }));
  }, [preset]);

  const topTwo = [...computed]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2);

  return (
    <InteractiveFrame
      title="Lab 02 · Query, Key, Value (Q / K / V) Workbench"
      hint="Pick what the current token is searching for and watch Q · K -> Softmax -> Weighted V"
    >
      <div className="control-row">
        {QKV_QUERY_PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === preset.id ? 'btn--red' : ''}`}
            onClick={() => setPresetId(item.id)}
          >
            Query from “{item.token}”
          </button>
        ))}
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Active Query Vector (Q) · Token “{preset.token}”</span>
          <span className="mono">
            Q = [{preset.queryVec.map((v) => v.toFixed(2)).join(', ')}]
          </span>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
          {preset.intent} <span className="mono">(dims: [animate, action, visual])</span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))',
          gap: '0.55rem',
          marginBottom: '1rem',
        }}
      >
        {computed.map((row) => {
          const isStrong = row.weight >= 0.2;
          return (
            <div
              key={row.token.word}
              className={`panel ${isStrong ? 'panel--blue' : ''}`}
              style={{ padding: '0.7rem' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                }}
              >
                <strong style={{ fontSize: '0.94rem' }}>{row.token.word}</strong>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: isStrong ? 'var(--accent-blue)' : 'var(--ink-muted)',
                  }}
                >
                  {Math.round(row.weight * 100)}%
                </span>
              </div>
              <div
                className="mono"
                style={{ fontSize: '0.67rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}
              >
                K = [{row.token.keyVec.map((v) => v.toFixed(1)).join(', ')}]
              </div>
              <div
                className="mono"
                style={{ fontSize: '0.68rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}
              >
                Q·K = {row.rawDot.toFixed(2)}
              </div>
              <div
                style={{
                  marginTop: '0.45rem',
                  paddingTop: '0.35rem',
                  borderTop: '1px solid var(--border-light)',
                  fontSize: '0.72rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                <strong>V:</strong> {row.token.valueLabel}
              </div>
            </div>
          );
        })}
      </div>

      <div className="panel panel--green">
        <div className="panel__kicker">
          <span style={{ color: 'var(--accent-green)' }}>
            Output Vector = Σ (weight_i × V_i)
          </span>
        </div>
        <div style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
          The updated representation of <strong>“{preset.token}”</strong> now
          blends{' '}
          <strong>
            {Math.round(topTwo[0].weight * 100)}% “{topTwo[0].token.word}” (
            {topTwo[0].token.valueLabel})
          </strong>{' '}
          and{' '}
          <strong>
            {Math.round(topTwo[1].weight * 100)}% “{topTwo[1].token.word}” (
            {topTwo[1].token.valueLabel})
          </strong>{' '}
          — turning an isolated word into a context-rich vector.
        </div>
      </div>
    </InteractiveFrame>
  );
}
