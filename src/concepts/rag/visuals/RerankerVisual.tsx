import { useMemo, useState } from 'react';
import { ArrowUpDown, Layers } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { RERANK_CANDIDATES, RERANK_QUERY } from '../data/ragData';

export function RerankerVisual() {
  const [rerankEnabled, setRerankEnabled] = useState(false);
  const [topKBudget, setTopKBudget] = useState(2);

  const ordered = useMemo(() => {
    const copy = [...RERANK_CANDIDATES];
    copy.sort((a, b) =>
      rerankEnabled
        ? b.crossEncoderScore - a.crossEncoderScore
        : b.biEncoderScore - a.biEncoderScore
    );
    return copy;
  }, [rerankEnabled]);

  const selectedForPrompt = ordered.slice(0, topKBudget);
  const totalTokens = selectedForPrompt.reduce((sum, c) => sum + c.tokens, 0);

  return (
    <InteractiveFrame
      title="Lab 06 · Two-Stage Retrieval (Bi-Encoder -> Cross-Encoder Reranker)"
      hint="Toggle the Cross-Encoder Reranker to see noisy candidates demoted before prompt injection"
    >
      <div className="control-row">
        <button
          type="button"
          className={`btn ${!rerankEnabled ? 'btn--active' : ''}`}
          onClick={() => setRerankEnabled(false)}
        >
          Stage 1 Only (Bi-Encoder)
        </button>
        <button
          type="button"
          className={`btn ${rerankEnabled ? 'btn--red' : ''}`}
          onClick={() => setRerankEnabled(true)}
        >
          <ArrowUpDown size={14} /> + Stage 2 Cross-Encoder Reranker
        </button>

        <label
          className="slider-group"
          style={{ maxWidth: '185px', marginLeft: 'auto' }}
        >
          <span className="slider-group__header">
            <span>Inject Top-K</span>
            <span className="mono">
              {topKBudget} chunks ({totalTokens} tok)
            </span>
          </span>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={topKBudget}
            onChange={(e) => setTopKBudget(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Query</span>
          <span className="mono">
            {rerankEnabled
              ? 'Cross-Encoder reads [Query + Chunk] jointly'
              : 'Bi-Encoder compared separate embeddings'}
          </span>
        </div>
        <strong style={{ fontSize: '0.96rem' }}>“{RERANK_QUERY}”</strong>
      </div>

      <div className="split-2" style={{ alignItems: 'start' }}>
        {/* Ranked Candidates */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {ordered.map((cand, idx) => {
            const score = rerankEnabled
              ? cand.crossEncoderScore
              : cand.biEncoderScore;
            const included = idx < topKBudget;
            return (
              <div
                key={cand.id}
                className={`panel ${included ? 'panel--green' : ''}`}
                style={{
                  padding: '0.75rem',
                  opacity: included ? 1 : 0.62,
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: '0.7rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.3rem',
                  }}
                >
                  <span>
                    <strong>#{idx + 1}</strong> · {cand.source}{' '}
                    {included ? '· IN PROMPT' : '· DROPPED'}
                  </span>
                  <strong
                    style={{
                      color:
                        score >= 0.85
                          ? 'var(--accent-green)'
                          : score >= 0.5
                          ? 'var(--accent-amber)'
                          : 'var(--accent-red)',
                    }}
                  >
                    {score.toFixed(2)}
                  </strong>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-primary)' }}>
                  “{cand.text}”
                </div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--ink-secondary)',
                    marginTop: '0.35rem',
                  }}
                >
                  {cand.why}
                </div>
              </div>
            );
          })}
        </div>

        {/* Assembled Prompt Inspector */}
        <div
          className="panel"
          style={{
            background: 'var(--bg-ink)',
            color: '#f5f5f2',
            borderColor: 'var(--bg-ink)',
          }}
        >
          <div className="panel__kicker" style={{ color: '#a8a8b2' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Layers size={13} /> Final Prompt Sent to LLM
            </span>
            <span className="mono">{totalTokens} context tokens</span>
          </div>

          <pre
            className="mono"
            style={{
              margin: 0,
              fontSize: '0.76rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              color: '#e8e8ec',
            }}
          >
            <span style={{ color: '#8ab4ff' }}>[SYSTEM]</span>
            {'\n'}
            Answer strictly using the numbered context below. Cite sources as
            [1], [2]. If the context does not contain the answer, say “I do not
            have enough information.”
            {'\n\n'}
            <span style={{ color: '#6ee7b7' }}>[RETRIEVED CONTEXT]</span>
            {'\n'}
            {selectedForPrompt
              .map((c, idx) => `[${idx + 1}] (${c.source}): ${c.text}`)
              .join('\n\n')}
            {'\n\n'}
            <span style={{ color: '#fca5a5' }}>[USER QUESTION]</span>
            {'\n'}
            {RERANK_QUERY}
          </pre>

          <div
            style={{
              marginTop: '0.9rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid #2b2b30',
              fontSize: '0.8rem',
              color: rerankEnabled ? '#6ee7b7' : '#fca5a5',
            }}
          >
            {rerankEnabled
              ? 'Result: Both privacy & GDPR clauses are now at the top of the prompt — the LLM answers accurately with citations [1][2].'
              : 'Problem: Without reranking, pricing-faq.md (#1) and model-training-blog.md (#2) fill the context budget, pushing the real privacy policy out!'}
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
