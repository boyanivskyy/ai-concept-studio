import { useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeDecodingDistribution } from '../engine/tokenMath';
import { DECODING_CANDIDATES, DECODING_PROMPT } from '../data/tokenData';

export function DecodingSamplerVisual() {
  const [temperature, setTemperature] = useState(0.8);
  const [topP, setTopP] = useState(0.9);
  const [topK, setTopK] = useState(5);
  const [sampledToken, setSampledToken] = useState<string | null>(null);

  const dist = useMemo(
    () =>
      computeDecodingDistribution(DECODING_CANDIDATES, temperature, topK, topP),
    [temperature, topK, topP]
  );

  function handleSample() {
    const r = Math.random();
    let acc = 0;
    for (const row of dist.rows) {
      if (row.finalProb <= 0) continue;
      acc += row.finalProb;
      if (r <= acc) {
        setSampledToken(row.token);
        return;
      }
    }
    setSampledToken(dist.rows[0]?.token ?? null);
  }

  return (
    <InteractiveFrame
      title="Lab 02 · Logits -> Softmax -> Temperature, Top-K & Top-P Sampler"
      hint="Slide Temperature from 0.0 (greedy) to 2.0 (chaotic) and watch Top-P trim the tail"
      mission={{
        conceptId: 'tokenization',
        id: 'tok-decoding',
        goal: 'Set Temperature to 0.0 (Greedy Decoding) so Entropy drops to 0.00 bits and the top token gets 100% probability.',
        completed: temperature === 0 && dist.entropyBits === 0,
        successNote:
          'Greedy decoding active! At T = 0, the model deterministically picks argmax(logits) — ideal for code extraction, classification, and reproducible tests.',
      }}
    >
      <div
        className="panel panel--white mono"
        style={{ fontSize: '0.78rem', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}
      >
        {DECODING_PROMPT}
      </div>

      <div className="control-row" style={{ gap: '1.1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>Temperature (T)</span>
            <span className="mono">{temperature.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={2}
            step={0.05}
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Top-P (Nucleus)</span>
            <span className="mono">{topP.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={topP}
            onChange={(e) => setTopP(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>Top-K Cap</span>
            <span className="mono">k = {topK}</span>
          </span>
          <input
            type="range"
            min={1}
            max={DECODING_CANDIDATES.length}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="control-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTemperature(0);
              setTopP(1);
              setTopK(7);
            }}
          >
            Preset: Code / Extraction (T=0)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTemperature(0.7);
              setTopP(0.9);
              setTopK(5);
            }}
          >
            Preset: Balanced Chat (T=0.7)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTemperature(1.6);
              setTopP(1);
              setTopK(7);
            }}
          >
            Preset: High Chaos (T=1.6)
          </button>
        </div>

        <button type="button" className="btn btn--blue" onClick={handleSample}>
          <Dices size={14} /> Sample Next Token
        </button>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Eligible Tokens</div>
          <div className="metric-cell__val">
            {dist.keptCount} / {dist.rows.length}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Entropy (Randomness)</div>
          <div className="metric-cell__val">{dist.entropyBits.toFixed(2)} bits</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Effective Choices</div>
          <div className="metric-cell__val">{dist.effectiveVocab.toFixed(1)}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Last Sampled</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {sampledToken ? `"${sampledToken}"` : '—'}
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Candidate Next-Token Distribution (Renormalized)</span>
          <span className="mono">P(i) = softmax(logit_i / T)</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.5rem' }}>
          {dist.rows.map((row) => {
            const isCut = row.status !== 'kept';
            const isSampled = sampledToken === row.token;
            return (
              <div
                key={row.token}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 78px 92px',
                  alignItems: 'center',
                  gap: '0.65rem',
                  opacity: isCut ? 0.45 : 1,
                }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: isSampled ? 700 : 600,
                    color: isSampled ? 'var(--accent-blue)' : 'var(--ink-primary)',
                  }}
                >
                  “{row.token}”
                </span>

                <div
                  style={{
                    height: '18px',
                    background: 'var(--bg-subtle)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${(row.finalProb * 100).toFixed(1)}%`,
                      background: isSampled
                        ? 'var(--accent-blue)'
                        : row.logit < 2
                        ? 'var(--accent-red)'
                        : 'var(--accent-green)',
                      transition: 'width 140ms ease',
                    }}
                  />
                </div>

                <span className="mono" style={{ fontSize: '0.78rem', textAlign: 'right', fontWeight: 600 }}>
                  {(row.finalProb * 100).toFixed(1)}%
                </span>

                <span
                  className="mono"
                  style={{
                    fontSize: '0.66rem',
                    textAlign: 'right',
                    color: isCut ? 'var(--accent-red)' : 'var(--ink-muted)',
                  }}
                >
                  {row.status === 'kept'
                    ? `z=${row.logit.toFixed(1)}`
                    : row.status === 'cut-topk'
                    ? 'CUT (Top-K)'
                    : 'CUT (Top-P)'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </InteractiveFrame>
  );
}
