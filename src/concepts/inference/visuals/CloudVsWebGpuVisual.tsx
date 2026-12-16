import { useMemo, useState } from 'react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { compareCloudVsWebGpu } from '../engine/inferenceMath';

export function CloudVsWebGpuVisual() {
  const [mau, setMau] = useState(25000);
  const [reqsPerUser, setReqsPerUser] = useState(60);

  const cmp = useMemo(
    () => compareCloudVsWebGpu(mau, reqsPerUser),
    [mau, reqsPerUser]
  );

  return (
    <InteractiveFrame
      title="Lab 03 · Cloud LLM API vs. Browser WebGPU (Transformers.js / On-Device)"
      hint="Scale active users to see when running a 1.5B–3B model in the user's browser saves thousands per month"
      mission={{
        conceptId: 'inference',
        id: 'inf-webgpu',
        goal: 'Scale Monthly Active Users until moving simple tasks to Browser WebGPU saves at least $20,000/year.',
        completed: cmp.annualSavingsUsd >= 20000,
        successNote:
          'At scale, running small quantized models (1B–3B) directly in the browser via WebGPU cuts inference bills to $0, keeps sensitive user text offline, and eliminates network round-trips!',
      }}
    >
      <div className="split-2" style={{ marginBottom: '1rem' }}>
        <label className="slider-group">
          <span className="slider-group__header">
            <span>Monthly Active Users</span>
            <span className="mono">{mau.toLocaleString()}</span>
          </span>
          <input
            type="range"
            min={5000}
            max={150000}
            step={5000}
            value={mau}
            onChange={(e) => setMau(Number(e.target.value))}
          />
        </label>

        <label className="slider-group">
          <span className="slider-group__header">
            <span>AI Requests / User / Month</span>
            <span className="mono">{reqsPerUser}</span>
          </span>
          <input
            type="range"
            min={10}
            max={200}
            step={10}
            value={reqsPerUser}
            onChange={(e) => setReqsPerUser(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="split-2">
        <div className="panel">
          <div className="panel__kicker">
            <span>Cloud API (Flash Tier)</span>
            <span className="mono">Frontier reasoning</span>
          </div>
          <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-amber)' }}>
            ${cmp.cloudMonthlyUsd.toLocaleString()}/mo
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.35rem' }}>
            Best for hard reasoning, tool calling, and zero client download. Data leaves the browser.
          </div>
        </div>

        <div className="panel panel--green">
          <div className="panel__kicker">
            <span>Browser WebGPU (Local 1.5B–3B Q4)</span>
            <span className="mono">Saves ${cmp.annualSavingsUsd.toLocaleString()}/yr</span>
          </div>
          <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-green)' }}>
            $0 / mo
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: '0.35rem' }}>
            Runs in-browser via WebGPU (cached in IndexedDB after 1st load). Works offline with 100% local privacy.
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
