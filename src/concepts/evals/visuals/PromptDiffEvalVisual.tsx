import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  evaluatePromptVersion,
  type PromptVersion,
} from '../engine/evalMath';
import { GOLDEN_EVAL_CASES } from '../data/evalData';

const VERSION_LABELS: Record<PromptVersion, { title: string; diff: string }> = {
  v1: {
    title: 'Prompt v1 (Baseline)',
    diff: 'Original system prompt. Good safety & abstention, but fails JSON formatting and misses the annual exception.',
  },
  v2: {
    title: 'Prompt v2 ("Fix JSON + Be Helpful")',
    diff: 'Developer added "Always be maximally helpful" and fixed JSON — accidentally causing a hallucination regression on tc-03!',
  },
  v3: {
    title: 'Prompt v3 (Strict Schema + Abstention)',
    diff: 'Fixed JSON via Constrained Decoding, restored explicit abstention rule, and retrieved the annual exception chunk.',
  },
};

export function PromptDiffEvalVisual() {
  const [version, setVersion] = useState<PromptVersion>('v2');

  const summary = useMemo(
    () => evaluatePromptVersion(GOLDEN_EVAL_CASES, version, 85),
    [version]
  );

  return (
    <InteractiveFrame
      title="Lab 01 · Prompt-Diff Regression Suite (CI Gate for AI)"
      hint="Switch between Prompt v1, v2, and v3 to see how a 'helpful' edit causes a hidden regression"
      mission={{
        conceptId: 'evals',
        id: 'evals-regression',
        goal: 'Inspect Prompt v2 (blocked by CI regression), then switch to Prompt v3 to pass all 6 golden test cases with zero regressions.',
        completed: version === 'v3' && summary.ciVerdict === 'ship',
        successNote:
          'CI Gate GREEN! Just like unit tests in Jest, a golden eval suite catches silent regressions before a prompt tweak reaches production users.',
      }}
    >
      <div className="control-row">
        {(['v1', 'v2', 'v3'] as PromptVersion[]).map((v) => (
          <button
            key={v}
            type="button"
            className={`btn ${
              version === v
                ? v === 'v3'
                  ? 'btn--blue'
                  : v === 'v2'
                  ? 'btn--red'
                  : 'btn--active'
                : ''
            }`}
            onClick={() => setVersion(v)}
          >
            {VERSION_LABELS[v].title}
          </button>
        ))}
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Pass Rate</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                summary.passRatePct >= 85
                  ? 'var(--accent-green)'
                  : 'var(--accent-red)',
            }}
          >
            {summary.passed}/{summary.total} ({summary.passRatePct}%)
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Regressions vs v1</div>
          <div
            className="metric-cell__val"
            style={{
              color:
                summary.regressionsFromV1 > 0
                  ? 'var(--accent-red)'
                  : 'var(--accent-green)',
            }}
          >
            {summary.regressionsFromV1}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">CI Merge Gate</div>
          <div
            className="metric-cell__val"
            style={{
              fontSize: '0.92rem',
              color:
                summary.ciVerdict === 'ship'
                  ? 'var(--accent-green)'
                  : 'var(--accent-red)',
            }}
          >
            {summary.ciVerdict === 'ship' ? 'SHIP (PASS >= 85%)' : 'BLOCK PR'}
          </div>
        </div>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '0.9rem', fontSize: '0.85rem' }}>
        <strong>Change summary:</strong> {VERSION_LABELS[version].diff}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {GOLDEN_EVAL_CASES.map((tc) => {
          const passed =
            version === 'v1'
              ? tc.v1Pass
              : version === 'v2'
              ? tc.v2Pass
              : tc.v3Pass;
          const note =
            version === 'v1'
              ? tc.v1Note
              : version === 'v2'
              ? tc.v2Note
              : tc.v3Note;
          const isRegression = tc.v1Pass && !passed;

          return (
            <div
              key={tc.id}
              className="panel"
              style={{
                padding: '0.65rem 0.85rem',
                borderColor: passed ? 'var(--border-mid)' : 'var(--accent-red)',
                background: isRegression ? 'var(--accent-red-soft)' : 'var(--bg-paper)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  marginBottom: '0.2rem',
                }}
              >
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                  {tc.id.toUpperCase()} · {tc.category}
                </span>
                <span
                  className="mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: passed ? 'var(--accent-green)' : 'var(--accent-red)',
                  }}
                >
                  {passed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {isRegression ? 'REGRESSION' : passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>“{tc.input}”</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.2rem' }}>
                {note}
              </div>
            </div>
          );
        })}
      </div>
    </InteractiveFrame>
  );
}
