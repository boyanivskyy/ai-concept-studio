import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { PRODUCTION_INCIDENTS } from '../../data/incidentsData';

const INCIDENTS_STORAGE_KEY = 'ai-concept-studio:incidents:v1';

function readSolvedIncidents(): string[] {
  try {
    const raw = window.localStorage.getItem(INCIDENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSolvedIncidents(ids: string[]): void {
  try {
    window.localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

interface IncidentLabPageProps {
  onOpenConcept: (id: string) => void;
  onGoHome: () => void;
}

export function IncidentLabPage({
  onOpenConcept,
  onGoHome,
}: IncidentLabPageProps) {
  const [activeId, setActiveId] = useState(PRODUCTION_INCIDENTS[0].id);
  const [selectedByIncident, setSelectedByIncident] = useState<
    Record<string, string[]>
  >({});
  const [solvedIds, setSolvedIds] = useState<string[]>(readSolvedIncidents);

  const incident =
    PRODUCTION_INCIDENTS.find((i) => i.id === activeId) ??
    PRODUCTION_INCIDENTS[0];
  const selected = selectedByIncident[incident.id] ?? [];

  const correctOptionIds = incident.options
    .filter((o) => o.isCorrect)
    .map((o) => o.id);
  const hasWrong = selected.some((id) => !correctOptionIds.includes(id));
  const isSolvedNow =
    !hasWrong &&
    correctOptionIds.length === selected.length &&
    correctOptionIds.every((id) => selected.includes(id));

  useEffect(() => {
    if (!isSolvedNow) return;
    setSolvedIds((prev) => {
      if (prev.includes(incident.id)) return prev;
      const next = [...prev, incident.id];
      saveSolvedIncidents(next);
      return next;
    });
  }, [isSolvedNow, incident.id]);

  function toggleOption(optionId: string) {
    setSelectedByIncident((prev) => {
      const cur = prev[incident.id] ?? [];
      const next = cur.includes(optionId)
        ? cur.filter((x) => x !== optionId)
        : cur.length >= 2
        ? [cur[1], optionId]
        : [...cur, optionId];
      return { ...prev, [incident.id]: next };
    });
  }

  function resetCurrent() {
    setSelectedByIncident((prev) => ({ ...prev, [incident.id]: [] }));
  }

  const isIncidentResolved = isSolvedNow || solvedIds.includes(incident.id);

  return (
    <main className="atlas-page">
      <section className="atlas-hero drafting-surface" style={{ paddingBottom: '2.5rem' }}>
        <div className="atlas-hero__inner">
          <div className="atlas-hero__kicker mono">
            <Wrench size={13} aria-hidden="true" />
            <span>PRODUCTION INCIDENT LAB · SYNTHESIS CAPSTONE</span>
          </div>
          <h1 className="atlas-hero__title" style={{ fontSize: 'clamp(1.9rem, 4vw, 2.9rem)' }}>
            Debug 4 Broken Production AI Systems
          </h1>
          <p className="atlas-hero__lead" style={{ marginBottom: '1.25rem' }}>
            Real AI engineering isn’t reciting definitions — it’s reading a
            broken trace and picking the exact architectural fixes. Inspect the
            evidence and select the <strong>2 root-cause fixes</strong> for each
            incident.
          </p>

          <div className="incident-scorebar">
            <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
              INCIDENTS RESOLVED: {solvedIds.length} / {PRODUCTION_INCIDENTS.length}
            </div>
            <button type="button" className="btn" onClick={onGoHome}>
              ← Back to Visual Atlas
            </button>
          </div>
        </div>
      </section>

      <div className="atlas-container" style={{ gap: '1.75rem', paddingTop: '2rem' }}>
        {/* Incident Selector Strip */}
        <div className="incident-tabs">
          {PRODUCTION_INCIDENTS.map((inc) => {
            const done = solvedIds.includes(inc.id);
            const active = inc.id === incident.id;
            return (
              <button
                key={inc.id}
                type="button"
                className={`incident-tab ${active ? 'incident-tab--active' : ''} ${
                  done ? 'incident-tab--done' : ''
                }`}
                onClick={() => setActiveId(inc.id)}
              >
                <div className="incident-tab__top mono">
                  <span style={{ color: done ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                    {done ? '✓ RESOLVED' : inc.severity}
                  </span>
                  <span>{inc.code}</span>
                </div>
                <div className="incident-tab__title">{inc.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Incident Workspace */}
        <div className="sandbox-frame">
          <div className="sandbox-top">
            <div>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-red)', fontWeight: 700 }}>
                {incident.code} · {incident.severity} PRODUCTION INCIDENT
              </div>
              <h2 style={{ fontSize: '1.45rem', marginTop: '0.2rem' }}>
                {incident.title}
              </h2>
            </div>
            <button type="button" className="btn" onClick={resetCurrent}>
              <RotateCcw size={13} /> Clear Selection
            </button>
          </div>

          <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)', marginBottom: '1rem' }}>
            <strong>Symptom:</strong> {incident.symptom}
          </p>

          {/* Live SLA Gauges */}
          <div className="metric-strip">
            {incident.brokenMetrics.map((m) => (
              <div key={m.label} className="metric-cell">
                <div className="metric-cell__label">{m.label}</div>
                <div
                  className="metric-cell__val"
                  style={{
                    color: isIncidentResolved
                      ? 'var(--accent-green)'
                      : 'var(--accent-red)',
                  }}
                >
                  {isIncidentResolved ? m.fixed : m.bad}
                </div>
              </div>
            ))}
          </div>

          {/* Evidence Trace */}
          <div className="panel panel--white" style={{ marginBottom: '1.1rem' }}>
            <div className="panel__kicker">
              <span>Production Telemetry &amp; Trace Evidence</span>
              <span className="mono">Select the 2 correct fixes below</span>
            </div>
            <div className="code-block" style={{ margin: '0.35rem 0 0', fontSize: '0.77rem' }}>
              {incident.evidenceLog}
            </div>
          </div>

          {/* 4 Fix Options */}
          <div className="incident-options">
            {incident.options.map((opt) => {
              const isPicked = selected.includes(opt.id);
              const showRight = isPicked && opt.isCorrect;
              const showWrong = isPicked && !opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`incident-opt ${
                    showRight
                      ? 'incident-opt--ok'
                      : showWrong
                      ? 'incident-opt--err'
                      : ''
                  }`}
                  onClick={() => toggleOption(opt.id)}
                >
                  <div className="incident-opt__head">
                    <span className="incident-opt__label">{opt.label}</span>
                    {showRight && (
                      <CheckCircle2 size={16} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                    )}
                    {showWrong && (
                      <XCircle size={16} style={{ color: 'var(--accent-red)', flexShrink: 0 }} />
                    )}
                  </div>
                  {isPicked && (
                    <div className="incident-opt__feedback">{opt.feedback}</div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Resolution / Postmortem Card */}
          {isIncidentResolved ? (
            <div className="panel panel--green" style={{ marginTop: '1.1rem' }}>
              <div className="panel__kicker">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShieldCheck size={15} /> INCIDENT RESOLVED · ENGINEERING POSTMORTEM
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-primary)', marginBottom: '0.75rem' }}>
                {incident.postmortem}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {incident.relatedConcepts.map((rc) => (
                  <button
                    key={rc.id}
                    type="button"
                    className="btn"
                    onClick={() => onOpenConcept(rc.id)}
                  >
                    <span>Review {rc.label}</span>
                    <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="panel panel--amber" style={{ marginTop: '1.1rem' }}>
              <div className="panel__kicker">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <AlertTriangle size={14} /> STATUS: ACTIVE INCIDENT ({selected.length}/2 FIXES SELECTED)
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Pick the 2 root-cause architectural fixes above to restore all 3 SLA metrics to GREEN.
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
