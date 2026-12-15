import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { computeLoraSavings } from '../engine/finetuneMath';

const MODEL_SIZES = [7, 14, 32, 70];

export function LoraRankVisual() {
  const [modelB, setModelB] = useState(14);
  const [rank, setRank] = useState(16);

  const calc = useMemo(() => computeLoraSavings(modelB, rank), [modelB, rank]);

  return (
    <InteractiveFrame
      title="Lab 02 · Full Fine-Tuning vs. LoRA & QLoRA VRAM Calculator"
      hint="Compare trainable parameters and GPU memory as you scale model size and LoRA rank r"
      mission={{
        conceptId: 'finetuning',
        id: 'ft-lora',
        goal: 'Configure a 14B (or larger) model with QLoRA so it fits on a single 24 GB consumer GPU (QLoRA VRAM <= 24 GB).',
        completed: modelB >= 14 && calc.fitsSingle24GbGpu,
        successNote:
          'Fits on 1× 24 GB GPU! Freezing 4-bit base weights and training tiny low-rank matrices (A × B) shrinks fine-tuning memory by >90% compared to full fine-tuning.',
      }}
    >
      <div className="control-row" style={{ gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {MODEL_SIZES.map((b) => (
            <button
              key={b}
              type="button"
              className={`btn ${modelB === b ? 'btn--active' : ''}`}
              onClick={() => setModelB(b)}
            >
              {b}B Model
            </button>
          ))}
        </div>

        <label className="slider-group" style={{ marginLeft: 'auto', minWidth: '200px' }}>
          <span className="slider-group__header">
            <span>LoRA Rank (r)</span>
            <span className="mono">r = {rank}</span>
          </span>
          <input
            type="range"
            min={4}
            max={64}
            step={4}
            value={rank}
            onChange={(e) => setRank(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">LoRA Trainable Params</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {calc.loraParamsM}M ({calc.trainablePct}%)
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Full FT VRAM</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-red)' }}>
            ~{calc.fullVramGb} GB
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">LoRA (FP16) VRAM</div>
          <div className="metric-cell__val">~{calc.loraVramGb} GB</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">QLoRA (4-bit) VRAM</div>
          <div
            className="metric-cell__val"
            style={{
              color: calc.fitsSingle24GbGpu
                ? 'var(--accent-green)'
                : 'var(--accent-amber)',
            }}
          >
            ~{calc.qloraVramGb} GB
          </div>
        </div>
      </div>

      <div className="panel panel--white" style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
        <strong>How LoRA works:</strong> Instead of updating a giant{' '}
        <code>4096 × 4096</code> weight matrix (16.7M numbers), LoRA freezes it
        and adds two skinny matrices <code>A (4096 × {rank})</code> and{' '}
        <code>B ({rank} × 4096)</code> — only{' '}
        <code>{((4096 * rank * 2) / 1000).toFixed(0)}k</code> trainable numbers
        per matrix, merged back at inference with <strong>zero latency overhead</strong>!
      </div>
    </InteractiveFrame>
  );
}
