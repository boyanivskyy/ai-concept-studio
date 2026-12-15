import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { estimateKvCache } from '../engine/attentionMath';

const KV_ARCHS = [
  { id: 'mha', label: 'MHA (64 KV heads)', kvHeads: 64, note: 'Original Transformer: every query head has its own K/V cache.' },
  { id: 'gqa', label: 'GQA 8:1 (8 KV heads)', kvHeads: 8, note: 'Modern standard (Llama 3 / Gemini): 8 query heads share 1 KV head — 8x smaller KV RAM!' },
  { id: 'mqa', label: 'MQA (1 KV head)', kvHeads: 1, note: 'Extreme compression: all 64 query heads share a single K/V pair.' },
];

export function KvCacheCostVisual() {
  const [contextK, setContextK] = useState(16); // in thousands of tokens
  const [archId, setArchId] = useState('gqa');

  const arch = KV_ARCHS.find((a) => a.id === archId) ?? KV_ARCHS[1];
  const tokens = contextK * 1000;

  const est = useMemo(
    () => estimateKvCache(tokens, arch.kvHeads),
    [tokens, arch.kvHeads]
  );

  const formattedCells =
    est.attentionCells >= 1e9
      ? `${(est.attentionCells / 1e9).toFixed(1)}B`
      : `${(est.attentionCells / 1e6).toFixed(0)}M`;

  return (
    <InteractiveFrame
      title="Lab 06 · Quadratic O(N²) Cost & KV Cache Memory Calculator"
      hint="Scale context length and switch MHA -> GQA -> MQA (70B-class model, 80 layers, FP16)"
      mission={{
        conceptId: 'attention',
        id: 'attn-kvcache',
        goal: 'Push Context Length to 128k tokens on MHA to observe VRAM explosion, then compare with GQA/MQA.',
        completed: contextK >= 128 && arch.id === 'mha',
        successNote:
          'At 128k tokens on classic MHA, a single user needs ~40 GB just for KV Cache! That is why modern LLMs switched to GQA (8× smaller).',
      }}
    >
      <div className="control-row" style={{ gap: '0.75rem' }}>
        {KV_ARCHS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === arch.id ? 'btn--active' : ''}`}
            onClick={() => setArchId(item.id)}
          >
            {item.label}
          </button>
        ))}

        <label className="slider-group" style={{ marginLeft: 'auto', minWidth: '210px' }}>
          <span className="slider-group__header">
            <span>Context Length (N)</span>
            <span className="mono">{contextK}k tokens</span>
          </span>
          <input
            type="range"
            min={2}
            max={128}
            step={2}
            value={contextK}
            onChange={(e) => setContextK(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">N × N Attention Pairs</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-red)' }}>
            {formattedCells}
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">KV Cache VRAM (1 user)</div>
          <div
            className="metric-cell__val"
            style={{
              color: est.kvCacheGb > 20 ? 'var(--accent-red)' : 'var(--accent-green)',
            }}
          >
            {est.kvCacheGb.toFixed(2)} GB
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">KV Cache Decode Speedup</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            ~{est.speedupFactor.toLocaleString()}×
          </div>
        </div>
      </div>

      <div className="panel panel--white">
        <div className="panel__kicker">
          <span>Architecture Note · {arch.label}</span>
          <span className="mono">80 layers × 128 head_dim × FP16</span>
        </div>
        <p style={{ fontSize: '0.88rem' }}>{arch.note}</p>
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
          Notice what happens when you double context from <code>16k</code> to{' '}
          <code>32k</code>: KV Cache RAM doubles (<code>O(N)</code>), while raw
          attention pair comparisons quadruple (<code>O(N²)</code>) — which is
          why FlashAttention tiles attention in fast on-chip SRAM instead of
          writing the giant <code>N × N</code> matrix to GPU HBM.
        </p>
      </div>
    </InteractiveFrame>
  );
}
