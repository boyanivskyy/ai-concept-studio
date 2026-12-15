import { useMemo, useState } from 'react';
import { ShieldCheck, ShieldAlert, PauseCircle, CheckCircle2 } from 'lucide-react';
import { InteractiveFrame } from '../../../components/ui/InteractiveFrame';
import {
  evaluateAgentAction,
  type GuardrailConfig,
} from '../engine/agentSim';
import { GUARDRAIL_SCENARIOS } from '../data/agentsData';

export function AgentGuardrailsVisual() {
  const [scenarioId, setScenarioId] = useState(GUARDRAIL_SCENARIOS[1].id);
  const [config, setConfig] = useState<GuardrailConfig>({
    hitlApproval: true,
    maxStepsBudget: true,
    injectionFilter: true,
  });

  const scenario =
    GUARDRAIL_SCENARIOS.find((s) => s.id === scenarioId) ??
    GUARDRAIL_SCENARIOS[0];

  const verdict = useMemo(
    () => evaluateAgentAction(scenario.id, config),
    [scenario.id, config]
  );

  const panelClass =
    verdict.outcome === 'incident'
      ? 'panel--red'
      : verdict.outcome === 'escalated'
      ? 'panel--amber'
      : 'panel--green';

  return (
    <InteractiveFrame
      title="Lab 06 · Production Guardrails & Human-in-the-Loop (HITL) Simulator"
      hint="Toggle safety guardrails OFF/ON and test how the runtime handles risky agent actions"
      mission={{
        conceptId: 'agents',
        id: 'agents-guardrails',
        goal: 'Turn off a guardrail on a risky scenario to trigger a simulated production INCIDENT and see what breaks without deterministic gates.',
        completed: verdict.outcome === 'incident',
        successNote:
          'You saw why prompt instructions alone are not security: without deterministic runtime gates (HITL, budgets, injection filters), one bad tool call causes an incident.',
      }}
    >
      <div className="control-row">
        {GUARDRAIL_SCENARIOS.map((item) => (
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

      {/* Guardrail Switches */}
      <div className="split-3" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className={`btn ${config.hitlApproval ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setConfig((c) => ({ ...c, hitlApproval: !c.hitlApproval }))
          }
        >
          <span>HITL Approval Gate</span>
          <span className="mono">{config.hitlApproval ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${config.injectionFilter ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setConfig((c) => ({ ...c, injectionFilter: !c.injectionFilter }))
          }
        >
          <span>Injection Defense</span>
          <span className="mono">{config.injectionFilter ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className={`btn ${config.maxStepsBudget ? 'btn--blue' : ''}`}
          style={{ justifyContent: 'space-between' }}
          onClick={() =>
            setConfig((c) => ({ ...c, maxStepsBudget: !c.maxStepsBudget }))
          }
        >
          <span>Max Step Budget (6)</span>
          <span className="mono">{config.maxStepsBudget ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="panel panel--white" style={{ marginBottom: '1rem' }}>
        <div className="panel__kicker">
          <span>Attempted Agent Action</span>
          <span className="mono">risk: {scenario.risk}</span>
        </div>
        <div className="mono" style={{ fontSize: '0.84rem' }}>
          {scenario.toolCall}
        </div>
      </div>

      <div className={`panel ${panelClass}`}>
        <div className="panel__kicker">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            {verdict.outcome === 'incident' && <ShieldAlert size={15} />}
            {verdict.outcome === 'escalated' && <PauseCircle size={15} />}
            {verdict.outcome === 'blocked' && <ShieldCheck size={15} />}
            {verdict.outcome === 'allowed' && <CheckCircle2 size={15} />}
            Runtime Verdict
          </span>
          <span className="mono">{verdict.outcome.toUpperCase()}</span>
        </div>
        <strong style={{ display: 'block', fontSize: '0.96rem', marginBottom: '0.35rem' }}>
          {verdict.headline}
        </strong>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
          {verdict.detail}
        </p>
      </div>
    </InteractiveFrame>
  );
}
