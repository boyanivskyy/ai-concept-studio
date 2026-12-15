import { useEffect } from 'react';
import { BookOpen, CheckCircle2, Printer, X, XCircle } from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';

interface CheatSheetDrawerProps {
  concept: ConceptDefinition;
  open: boolean;
  onClose: () => void;
}

export function CheatSheetDrawer({
  concept,
  open,
  onClose,
}: CheatSheetDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !concept.cheatSheet) return null;

  const sheet = concept.cheatSheet;

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${concept.label} 1-Page Cheat Sheet`}
      onClick={onClose}
    >
      <div className="sheet-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-drawer__header">
          <div>
            <div className="sheet-drawer__kicker mono">
              <BookOpen size={13} aria-hidden="true" />
              <span>
                Concept {concept.number} · 1-Page Cheat Sheet
              </span>
            </div>
            <h2 className="sheet-drawer__title">{concept.label}</h2>
          </div>
          <div className="sheet-drawer__actions">
            <button
              type="button"
              className="btn sheet-drawer__close"
              onClick={() => window.print()}
              title="Print or save 1-page cheat sheet as PDF"
            >
              <Printer size={14} /> Print / PDF
            </button>
            <button
              type="button"
              className="btn sheet-drawer__close"
              onClick={onClose}
              aria-label="Close cheat sheet"
            >
              <X size={15} /> Close
            </button>
          </div>
        </div>

        <div className="sheet-drawer__body">
          <div className="sheet-oneliner">{sheet.oneLiner}</div>

          <section className="sheet-section">
            <h3 className="sheet-section__title mono">Core Mental Models</h3>
            <div className="sheet-list">
              {sheet.mentalModels.map((item) => (
                <div key={item.title} className="sheet-card">
                  <div className="sheet-card__title">{item.title}</div>
                  <div className="sheet-card__body">{item.summary}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="sheet-section">
            <h3 className="sheet-section__title mono">Key Formulas &amp; Rules</h3>
            <div className="sheet-list">
              {sheet.keyFormulas.map((f) => (
                <div key={f.label} className="sheet-card">
                  <div className="sheet-card__kicker mono">{f.label}</div>
                  <div className="sheet-card__formula mono">{f.formula}</div>
                  <div className="sheet-card__body">{f.note}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="sheet-section">
            <h3 className="sheet-section__title mono">When to Use vs. Skip</h3>
            <div className="split-2">
              <div className="panel panel--green">
                <div className="panel__kicker">
                  <span>Use When</span>
                  <CheckCircle2 size={13} aria-hidden="true" />
                </div>
                <ul className="sheet-bullets">
                  {sheet.useWhen.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="panel panel--red">
                <div className="panel__kicker">
                  <span>Skip / Avoid When</span>
                  <XCircle size={13} aria-hidden="true" />
                </div>
                <ul className="sheet-bullets">
                  {sheet.avoidWhen.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="sheet-section">
            <h3 className="sheet-section__title mono">
              Top Production Failure Modes
            </h3>
            <div className="sheet-list">
              {sheet.failureModes.map((fm) => (
                <div key={fm.name} className="sheet-card">
                  <div className="sheet-card__title">{fm.name}</div>
                  <div className="sheet-card__body">
                    <strong>Symptom:</strong> {fm.symptom}
                  </div>
                  <div className="sheet-card__body" style={{ marginTop: '0.25rem' }}>
                    <strong>Fix:</strong> {fm.fix}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
