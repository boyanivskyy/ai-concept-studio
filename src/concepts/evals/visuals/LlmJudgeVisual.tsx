import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { JUDGE_SCENARIOS } from '../data/evalData';

export function LlmJudgeVisual() {
  const [scenarioId, setScenarioId] = useState(JUDGE_SCENARIOS[0].id);
  const [judgeStyle, setJudgeStyle] = useState<'likert' | 'binary'>('likert');

  const scenario =
    JUDGE_SCENARIOS.find((s) => s.id === scenarioId) ?? JUDGE_SCENARIOS[0];

  return (
    <InteractiveFrame
      title="Lab 02 · Deterministic Checks vs. LLM-as-a-Judge (Binary vs. 1–5 Scale)"
      hint="Compare a vague 1–5 Likert judge against a strict Binary Pass/Fail rubric"
      mission={{
        conceptId: 'evals',
        id: 'evals-judge',
        goal: 'Switch to Strict Binary Rubric on the "Polite But Wrong" answer to catch the hallucination that a 1–5 Likert scale rated 4/5.',
        completed: scenario.id === 'polite-wrong' && judgeStyle === 'binary',
        successNote:
          'Caught! Binary pass/fail rubrics grounded in concrete criteria ("every claim matches source chunk") beat vague 1–5 scales that reward polite fluff.',
      }}
    >
      <div className="control-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {JUDGE_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`btn ${s.id === scenario.id ? 'btn--active' : ''}`}
              onClick={() => setScenarioId(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn ${judgeStyle === 'likert' ? 'btn--red' : ''}`}
            onClick={() => setJudgeStyle('likert')}
          >
            1–5 Likert Judge
          </button>
          <button
            type="button"
            className={`btn ${judgeStyle === 'binary' ? 'btn--blue' : ''}`}
            onClick={() => setJudgeStyle('binary')}
          >
            Strict Binary Rubric
          </button>
        </div>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Model Response Under Evaluation</span>
          <span className="mono">Q: {scenario.userQuestion}</span>
        </div>
        <div style={{ fontSize: '0.9rem', lineHeight: 1.55 }}>
          “{scenario.modelAnswer}”
        </div>
      </div>

      <div className="split-2">
        <div className="panel">
          <div className="panel__kicker">
            <span>Layer 1 · Deterministic Code Checks (Free &amp; Instant)</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {scenario.deterministicChecks.map((chk) => (
              <div
                key={chk.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.82rem',
                  paddingBottom: '0.35rem',
                  borderBottom: '1px solid var(--border-light)',
                }}
              >
                <span>{chk.name}</span>
                <span
                  className="mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.74rem',
                    color: chk.pass ? 'var(--accent-green)' : 'var(--accent-red)',
                  }}
                >
                  {chk.pass ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {chk.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`panel ${
            judgeStyle === 'binary'
              ? scenario.binaryRubricPass
                ? 'panel--green'
                : 'panel--red'
              : 'panel--amber'
          }`}
        >
          <div className="panel__kicker">
            <span>
              Layer 2 ·{' '}
              {judgeStyle === 'binary'
                ? 'Strict Binary LLM-as-a-Judge'
                : 'Unanchored 1–5 Likert LLM Judge'}
            </span>
          </div>
          {judgeStyle === 'binary' ? (
            <>
              <div
                className="mono"
                style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}
              >
                {scenario.binaryRubricPass ? 'VERDICT: PASS' : 'VERDICT: FAIL'}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                {scenario.binaryReason}
              </div>
            </>
          ) : (
            <>
              <div
                className="mono"
                style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}
              >
                SCORE: {scenario.likertScore}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                {scenario.likertFlaw}
              </div>
            </>
          )}
        </div>
      </div>
    </InteractiveFrame>
  );
}
