import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { softmax } from '../engine/attentionMath';
import { CAUSAL_RAW_LOGITS, CAUSAL_TOKENS } from '../data/attentionData';

export function CausalMaskVisual() {
  const [causal, setCausal] = useState(true);

  const weights = useMemo(() => {
    return CAUSAL_RAW_LOGITS.map((row, rIdx) => {
      const masked = row.map((logit, cIdx) =>
        causal && cIdx > rIdx ? Number.NEGATIVE_INFINITY : logit
      );
      return softmax(masked);
    });
  }, [causal]);

  return (
    <InteractiveFrame
      title="Lab 05 · Causal Masking (Decoder LLMs vs. Bidirectional Encoders)"
      hint="Toggle Causal Masking to see how GPT/Gemini/Claude hide future tokens with -∞"
      mission={{
        conceptId: 'attention',
        id: 'attn-causal',
        goal: 'Switch to Bidirectional Encoder mode to see how embedding models unlock the upper-right triangle of future tokens.',
        completed: !causal,
        successNote:
          'Unlocked! Encoders (BERT / embedding models) read full sentences bidirectionally, while decoder LLMs mask the upper triangle with -∞.',
      }}
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${causal ? 'btn--red' : ''}`}
          onClick={() => setCausal(true)}
        >
          Decoder · Causal Mask ON (GPT / Gemini / Claude)
        </button>
        <button
          type="button"
          className={`btn ${!causal ? 'btn--blue' : ''}`}
          onClick={() => setCausal(false)}
        >
          Encoder · Bidirectional (BERT / Embedding Models)
        </button>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem', overflowX: 'auto' }}>
        <div className="panel__kicker">
          <span>Attention Matrix After Mask + Softmax</span>
          <span className="mono">
            {causal ? 'upper triangle = -∞ -> exp(-∞) = 0.00' : 'every token sees all tokens'}
          </span>
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '0.5rem',
            tableLayout: 'fixed',
            minWidth: '440px',
          }}
        >
          <thead>
            <tr>
              <th className="mono" style={{ width: '96px', textAlign: 'left', fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                Token \ Sees
              </th>
              {CAUSAL_TOKENS.map((tok, i) => (
                <th key={`h-${i}`} className="mono" style={{ fontSize: '0.74rem', padding: '0.35rem', color: 'var(--ink-secondary)' }}>
                  {tok}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weights.map((row, rIdx) => (
              <tr key={`r-${rIdx}`}>
                <td className="mono" style={{ fontSize: '0.76rem', fontWeight: 600, padding: '0.4rem 0.25rem' }}>
                  {CAUSAL_TOKENS[rIdx]}
                </td>
                {row.map((val, cIdx) => {
                  const isBlocked = causal && cIdx > rIdx;
                  return (
                    <td
                      key={`c-${rIdx}-${cIdx}`}
                      className="mono"
                      style={{
                        textAlign: 'center',
                        fontSize: '0.74rem',
                        padding: '0.5rem 0.2rem',
                        border: '1px solid var(--border-light)',
                        background: isBlocked
                          ? 'var(--bg-subtle)'
                          : `rgba(36, 184, 120, ${Math.min(0.75, val * 1.1).toFixed(2)})`,
                        color: isBlocked
                          ? 'var(--ink-muted)'
                          : val >= 0.45
                          ? '#ffffff'
                          : 'var(--ink-primary)',
                        fontWeight: isBlocked ? 400 : 600,
                      }}
                    >
                      {isBlocked ? '-∞ (0)' : val.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`panel ${causal ? 'panel--red' : 'panel--blue'}`}>
        <div className="panel__kicker">
          <span>Why this matters</span>
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
          {causal
            ? 'During next-token prediction, "retrieves" can only attend to ["RAG", "retrieves"]. Adding -∞ to future cells before Softmax forces their weight to exactly 0, allowing the entire sequence to be trained in parallel without leaking answers from the future.'
            : 'Embedding models and encoders (like BERT) do not generate left-to-right — they need full bidirectional context so "RAG" can already attend to "generating" at the end of the sentence.'}
        </p>
      </div>
    </InteractiveFrame>
  );
}
