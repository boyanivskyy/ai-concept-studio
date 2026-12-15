import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { tokenizeBpe, type BpeToken } from '../engine/tokenMath';
import { BPE_PRESETS } from '../data/tokenData';

const KIND_STYLES: Record<BpeToken['kind'], { bg: string; border: string; label: string }> = {
  word: { bg: 'var(--accent-blue-soft)', border: 'var(--accent-blue)', label: 'Whole word' },
  subword: { bg: 'var(--accent-green-soft)', border: 'var(--accent-green)', label: 'Subword' },
  number: { bg: 'var(--accent-amber-soft)', border: 'var(--accent-amber)', label: 'Number chunk' },
  punct: { bg: 'var(--bg-subtle)', border: 'var(--border-mid)', label: 'Punctuation' },
  byte: { bg: 'var(--accent-red-soft)', border: 'var(--accent-red)', label: 'UTF-8 Byte' },
};

export function BpeTokenizerVisual() {
  const [text, setText] = useState(BPE_PRESETS[0].text);
  const [activePresetId, setActivePresetId] = useState<string | null>(BPE_PRESETS[0].id);

  const result = useMemo(() => tokenizeBpe(text), [text]);
  const activePreset = BPE_PRESETS.find((p) => p.id === activePresetId);
  const hasByteExpansion = result.tokens.some((t) => t.kind === 'byte');

  return (
    <InteractiveFrame
      title="Lab 01 · Live BPE Tokenizer & Bring-Your-Own-Text Playground"
      hint="Click a preset or type your own text/code/emoji to see the exact token IDs an LLM receives"
      mission={{
        conceptId: 'tokenization',
        id: 'tok-bpe',
        goal: 'Try the Multilingual & Emoji preset (or type an emoji / non-Latin text) to trigger red UTF-8 byte-level token expansion.',
        completed: hasByteExpansion,
        successNote:
          'Byte expansion triggered! Non-Latin scripts and emojis split into multiple UTF-8 byte tokens, explaining why they consume 2–4× more context and latency than English.',
      }}
    >
      <div className="control-row">
        {BPE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`btn ${activePresetId === preset.id ? 'btn--active' : ''}`}
            onClick={() => {
              setActivePresetId(preset.id);
              setText(preset.text);
            }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <label
          htmlFor="bpe-input"
          className="mono"
          style={{
            display: 'block',
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            color: 'var(--ink-muted)',
            marginBottom: '0.35rem',
          }}
        >
          Input Text (Editable — paste your own prompt, code, or emoji)
        </label>
        <textarea
          id="bpe-input"
          rows={2}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActivePresetId(null);
          }}
          style={{
            width: '100%',
            padding: '0.7rem 0.85rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.88rem',
            background: 'var(--bg-paper)',
            color: 'var(--ink-primary)',
            border: '1px solid var(--border-strong)',
            resize: 'vertical',
          }}
        />
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Total Tokens</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {result.tokens.length}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Characters</div>
          <div className="metric-cell__val">{result.charCount}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">UTF-8 Bytes</div>
          <div className="metric-cell__val">{result.byteCount}</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Chars / Token</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                result.charsPerToken > 0 && result.charsPerToken < 2.6
                  ? 'var(--accent-red)'
                  : 'var(--accent-green)',
            }}
          >
            {result.charsPerToken || '—'}
          </div>
        </div>
      </div>

      {/* Visual Token Pills */}
      <div className="panel panel--white" style={{ marginBottom: '0.9rem' }}>
        <div className="panel__kicker">
          <span>What the Transformer Actually Sees (Token Slices + Vocab IDs)</span>
          <span className="mono">· = leading space</span>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.45rem',
            marginTop: '0.5rem',
          }}
        >
          {result.tokens.length === 0 ? (
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
              Type anything above to inspect its BPE tokens.
            </span>
          ) : (
            result.tokens.map((tok, idx) => {
              const st = KIND_STYLES[tok.kind];
              return (
                <div
                  key={`${tok.id}-${idx}`}
                  style={{
                    border: `1px solid ${st.border}`,
                    background: st.bg,
                    padding: '0.3rem 0.5rem',
                    display: 'inline-flex',
                    flexDirection: 'column',
                    gap: '0.1rem',
                  }}
                >
                  <span
                    className="mono"
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--ink-primary)',
                    }}
                  >
                    {tok.display}
                  </span>
                  <span
                    className="mono"
                    style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}
                  >
                    #{tok.id}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Legend + Insight */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.74rem',
          color: 'var(--ink-secondary)',
          marginBottom: activePreset ? '0.85rem' : 0,
        }}
      >
        {(Object.keys(KIND_STYLES) as Array<BpeToken['kind']>).map((k) => (
          <span
            key={k}
            className="mono"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <span
              style={{
                width: '10px',
                height: '10px',
                display: 'inline-block',
                background: KIND_STYLES[k].bg,
                border: `1px solid ${KIND_STYLES[k].border}`,
              }}
            />
            {KIND_STYLES[k].label}
          </span>
        ))}
      </div>

      {activePreset && (
        <div className="panel panel--blue" style={{ fontSize: '0.86rem' }}>
          <strong>Why this matters:</strong> {activePreset.insight}
        </div>
      )}
    </InteractiveFrame>
  );
}
