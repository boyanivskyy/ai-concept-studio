import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  computeQuantizationFit,
  type QuantPrecision,
} from '../engine/inferenceMath';

const SIZES = [3, 8, 14, 32, 70];
const PRECISIONS: Array<{ id: QuantPrecision; label: string }> = [
  { id: 'fp16', label: 'FP16 (16-bit)' },
  { id: 'int8', label: 'INT8 (8-bit)' },
  { id: 'q4', label: 'Q4_K_M / NF4 (4-bit)' },
  { id: 'q2', label: 'Q2 (2-bit extreme)' },
];

export function QuantizationLabVisual() {
  const [modelB, setModelB] = useState(14);
  const [precision, setPrecision] = useState<QuantPrecision>('fp16');

  const fit = useMemo(
    () => computeQuantizationFit(modelB, precision),
    [modelB, precision]
  );

  return (
    <InteractiveFrame
      title="Lab 01 · Weight Quantization & Hardware VRAM Fit Calculator"
      hint="Shrink precision from FP16 -> INT8 -> Q4 to fit a 14B model onto a standard 16 GB laptop"
      mission={{
        conceptId: 'inference',
        id: 'inf-quant',
        goal: 'Quantize a 14B model so it fits inside a 16 GB MacBook / Laptop (Total RAM <= 13.5 GB) without dropping to Q2.',
        completed: modelB >= 14 && precision === 'q4' && fit.fitsLaptop16Gb,
        successNote:
          'Fits on a 16 GB laptop! 4-bit quantization (Q4_K_M / NF4) cuts weight memory by ~72% while retaining ~98.5% of FP16 quality — and makes decoding 3× faster because GPUs read 4× fewer bytes per token.',
      }}
    >
      <div className="control-row">
        {SIZES.map((b) => (
          <button
            key={b}
            type="button"
            className={`btn ${modelB === b ? 'btn--active' : ''}`}
            onClick={() => setModelB(b)}
          >
            {b}B Params
          </button>
        ))}
      </div>

      <div className="control-row">
        {PRECISIONS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`btn ${
              precision === p.id
                ? p.id === 'q2'
                  ? 'btn--red'
                  : 'btn--blue'
                : ''
            }`}
            onClick={() => setPrecision(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="metric-strip">
        <div className="metric-cell">
          <div className="metric-cell__label">Model Weights</div>
          <div className="metric-cell__val">{fit.weightsGb} GB</div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Total RAM (incl. KV)</div>
          <div className="metric-cell__val" style={{ color: 'var(--accent-blue)' }}>
            {fit.totalRamGb} GB
          </div>
        </div>
        <div className="metric-cell">
          <div className="metric-cell__label">Quality Retention</div>
          <div className="metric-cell__val" style={{ fontSize: '0.84rem' }}>
            {fit.qualityRetention}
          </div>
        </div>
      </div>

      <div className="split-3">
        {[
          { name: '16 GB Laptop / M4', ok: fit.fitsLaptop16Gb },
          { name: '24 GB GPU (RTX 4090)', ok: fit.fitsRtx24Gb },
          { name: '80 GB Cloud H100', ok: fit.fitsH10080Gb },
        ].map((hw) => (
          <div
            key={hw.name}
            className={`panel ${hw.ok ? 'panel--green' : 'panel--red'}`}
          >
            <div className="panel__kicker">
              <span>{hw.name}</span>
              {hw.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            </div>
            <div className="mono" style={{ fontWeight: 700, fontSize: '0.84rem' }}>
              {hw.ok ? 'FITS & RUNS LOCALLY' : 'OOM (Needs more VRAM)'}
            </div>
          </div>
        ))}
      </div>
    </InteractiveFrame>
  );
}
