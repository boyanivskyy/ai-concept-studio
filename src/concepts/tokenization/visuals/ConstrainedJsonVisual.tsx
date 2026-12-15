import { useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { CONSTRAINED_JSON_STEPS } from '../data/tokenData';

export function ConstrainedJsonVisual() {
  const [stepIdx, setStepIdx] = useState(0);
  const [constrained, setConstrained] = useState(true);

  const current = CONSTRAINED_JSON_STEPS[stepIdx];

  const validProbSum = current.candidates
    .filter((c) => c.validInSchema)
    .reduce((sum, c) => sum + c.rawProb, 0);

  return (
    <InteractiveFrame
      title="Lab 03 · Constrained Decoding (100% Guaranteed Valid JSON)"
      hint="Step through tokens and toggle Schema Masking ON/OFF to see why JSON.parse() never crashes"
      mission={{
        conceptId: 'tokenization',
        id: 'tok-constrained',
        goal: 'Inspect Step 2 (Enum field) with Schema Masking ON to watch invalid enum "critical" get masked to -∞ and "high" promoted.',
        completed: stepIdx === 1 && constrained,
        successNote:
          'Constrained decoding acts like a finite-state machine over the vocabulary: illegal tokens get logit = -∞ before Softmax, making schema violations mathematically impossible.',
      }}
    >
      <div className="control-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {CONSTRAINED_JSON_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              className={`btn ${idx === stepIdx ? 'btn--active' : ''}`}
              onClick={() => setStepIdx(idx)}
            >
              Step {s.step}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${constrained ? 'btn--blue' : ''}`}
            onClick={() => setConstrained(true)}
          >
            Schema Mask ON
          </button>
          <button
            type="button"
            className={`btn ${!constrained ? 'btn--red' : ''}`}
            onClick={() => setConstrained(false)}
          >
            Prompt-Only (OFF)
          </button>
        </div>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Output Buffer So Far</span>
          <span className="mono">{current.grammarExpects}</span>
        </div>
        <div className="mono" style={{ fontSize: '0.92rem', fontWeight: 600 }}>
          {current.generatedSoFar || '(empty — awaiting first token)'}
          <span
            style={{
              background: constrained ? 'var(--accent-green-soft)' : 'var(--accent-red-soft)',
              color: constrained ? 'var(--accent-green)' : 'var(--accent-red)',
              padding: '0.1rem 0.35rem',
              marginLeft: '0.2rem',
            }}
          >
            {constrained ? current.chosenConstrained : current.chosenUnconstrained}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
        {current.candidates.map((cand) => {
          const maskedOut = constrained && !cand.validInSchema;
          const displayProb = constrained
            ? cand.validInSchema && validProbSum > 0
              ? cand.rawProb / validProbSum
              : 0
            : cand.rawProb;

          return (
            <div
              key={cand.token}
              className="panel"
              style={{
                padding: '0.65rem 0.85rem',
                opacity: maskedOut ? 0.5 : 1,
                borderColor: maskedOut
                  ? 'var(--border-mid)'
                  : cand.validInSchema
                  ? 'var(--accent-green)'
                  : 'var(--accent-red)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <span className="mono" style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                  {cand.token}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: maskedOut
                      ? 'var(--accent-red)'
                      : cand.validInSchema
                      ? 'var(--accent-green)'
                      : 'var(--accent-red)',
                  }}
                >
                  {maskedOut
                    ? 'logit = -∞ (0.0%)'
                    : `${(displayProb * 100).toFixed(1)}%`}
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.2rem' }}>
                {cand.reason}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`panel ${constrained ? 'panel--green' : 'panel--red'}`}>
        <div className="panel__kicker">
          <span>
            {constrained
              ? 'Guaranteed Runtime Result (Strict JSON Schema)'
              : 'Unconstrained Risk (Prompt-Only JSON)'}
          </span>
          {constrained ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
          {constrained
            ? `Selected ${current.chosenConstrained}. Because the inference engine applies a grammar bitmask before Softmax, your TypeScript/Zod parser receives 100% valid JSON on the first try.`
            : `Without a grammar mask, the model happily picks ${current.chosenUnconstrained} — breaking JSON.parse() or violating your TypeScript union type in production.`}
        </div>
      </div>
    </InteractiveFrame>
  );
}
