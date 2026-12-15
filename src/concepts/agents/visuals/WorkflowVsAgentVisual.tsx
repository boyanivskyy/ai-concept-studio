import { useState } from 'react';
import { GitBranch, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import { WORKFLOW_VS_AGENT } from '../data/agentsData';

export function WorkflowVsAgentVisual() {
  const [scenarioId, setScenarioId] = useState(WORKFLOW_VS_AGENT[0].id);
  const scenario =
    WORKFLOW_VS_AGENT.find((s) => s.id === scenarioId) ?? WORKFLOW_VS_AGENT[0];

  return (
    <InteractiveFrame
      title="Lab 01 · Rigid Workflow vs. Adaptive Agent Loop"
      hint="Compare how a hardcoded chain reacts vs. an LLM in a feedback loop"
    >
      <div className="control-row">
        {WORKFLOW_VS_AGENT.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${item.id === scenario.id ? 'btn--active' : ''}`}
            onClick={() => setScenarioId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>User Goal</span>
        </div>
        <strong style={{ fontSize: '0.98rem' }}>“{scenario.goal}”</strong>
      </div>

      <div className="split-2">
        <div className="panel panel--red">
          <div className="panel__kicker">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-red)' }}>
              <GitBranch size={14} /> Hardcoded Workflow (A -&gt; B -&gt; C)
            </span>
            <span className="mono">code owns control flow</span>
          </div>
          <div style={{ display: 'grid', gap: '0.4rem', marginBottom: '0.75rem' }}>
            {scenario.workflowSteps.map((step) => (
              <div
                key={step}
                className="mono"
                style={{
                  fontSize: '0.76rem',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-light)',
                  padding: '0.45rem 0.6rem',
                }}
              >
                {step}
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--accent-red)', fontWeight: 600, display: 'flex', gap: '0.35rem' }}>
            <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{scenario.workflowFailure}</span>
          </div>
        </div>

        <div className="panel panel--green">
          <div className="panel__kicker">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-green)' }}>
              <RefreshCw size={14} /> AI Agent (LLM + Tools Loop)
            </span>
            <span className="mono">LLM owns control flow</span>
          </div>
          <div style={{ display: 'grid', gap: '0.4rem', marginBottom: '0.75rem' }}>
            {scenario.agentSteps.map((step) => (
              <div
                key={step}
                className="mono"
                style={{
                  fontSize: '0.76rem',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--accent-green)',
                  padding: '0.45rem 0.6rem',
                }}
              >
                {step}
              </div>
            ))}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--accent-green)', fontWeight: 600, display: 'flex', gap: '0.35rem' }}>
            <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{scenario.agentSuccess}</span>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
