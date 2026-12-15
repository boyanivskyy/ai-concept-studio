import { useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { SPOTLIGHT_SENTENCES } from '../data/attentionData';

export function PronounAttentionVisual() {
  const [sentenceId, setSentenceId] = useState(SPOTLIGHT_SENTENCES[0].id);
  const sentence =
    SPOTLIGHT_SENTENCES.find((s) => s.id === sentenceId) ??
    SPOTLIGHT_SENTENCES[0];

  const availableFocusIndices = Object.keys(sentence.weightsByFocus).map(Number);
  const [focusIdx, setFocusIdx] = useState(sentence.defaultFocusIndex);

  const activeFocus = availableFocusIndices.includes(focusIdx)
    ? focusIdx
    : sentence.defaultFocusIndex;
  const weights = sentence.weightsByFocus[activeFocus] ?? [];
  const maxWeight = Math.max(...weights, 0.01);

  return (
    <InteractiveFrame
      title="Lab 01 · Interactive Attention Spotlight"
      hint="Switch sentences or click highlighted tokens to see where attention flows"
    >
      <div className="control-row">
        {SPOTLIGHT_SENTENCES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === sentence.id ? 'btn--active' : ''}`}
            onClick={() => {
              setSentenceId(item.id);
              setFocusIdx(item.defaultFocusIndex);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Token strip */}
      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>
            Attending from: <strong style={{ color: 'var(--accent-red)' }}>“{sentence.tokens[activeFocus]}”</strong>
          </span>
          <span className="mono">click underlined tokens to switch focus</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginTop: '0.75rem',
            alignItems: 'flex-end',
          }}
        >
          {sentence.tokens.map((tok, idx) => {
            const w = weights[idx] ?? 0;
            const isFocus = idx === activeFocus;
            const isSelectable = availableFocusIndices.includes(idx);
            const intensity = Math.min(1, w / maxWeight);

            return (
              <button
                key={`${sentence.id}-${idx}`}
                type="button"
                disabled={!isSelectable}
                onClick={() => isSelectable && setFocusIdx(idx)}
                style={{
                  appearance: 'none',
                  border: isFocus
                    ? '2px solid var(--accent-red)'
                    : w >= 0.25
                    ? '1.5px solid var(--accent-blue)'
                    : '1px solid var(--border-mid)',
                  background: isFocus
                    ? 'var(--accent-red-soft)'
                    : `rgba(91, 138, 245, ${(intensity * 0.26).toFixed(2)})`,
                  color: 'var(--ink-primary)',
                  padding: '0.45rem 0.65rem',
                  cursor: isSelectable ? 'pointer' : 'default',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: '58px',
                  transition: 'all 140ms ease',
                }}
              >
                <span
                  style={{
                    fontWeight: isFocus || w >= 0.25 ? 700 : 500,
                    fontSize: '0.94rem',
                    textDecoration: isSelectable && !isFocus ? 'underline' : 'none',
                    textUnderlineOffset: '3px',
                  }}
                >
                  {tok}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.68rem',
                    color: isFocus
                      ? 'var(--accent-red)'
                      : w >= 0.25
                      ? 'var(--accent-blue)'
                      : 'var(--ink-muted)',
                    marginTop: '0.2rem',
                  }}
                >
                  {Math.round(w * 100)}%
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    width: '100%',
                    height: '4px',
                    background: 'var(--bg-subtle)',
                    marginTop: '0.25rem',
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      height: '100%',
                      width: `${Math.round(w * 100)}%`,
                      background: isFocus
                        ? 'var(--accent-red)'
                        : 'var(--accent-blue)',
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel panel--blue">
        <div className="panel__kicker">
          <span style={{ color: 'var(--accent-blue)' }}>What the model just learned</span>
        </div>
        <p style={{ fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
          {sentence.explanationByFocus[activeFocus]}
        </p>
      </div>
    </InteractiveFrame>
  );
}
