import { useEffect, useRef, useState, type ReactNode } from 'react';
import { RotateCcw, Check, X } from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';
import {
  clearConceptProgress,
  getConceptProgress,
  saveConceptProgress,
} from '../../utils/readingProgress';

interface ConceptShellProps {
  concept: ConceptDefinition;
  children: ReactNode;
}

export function ConceptShell({ concept, children }: ConceptShellProps) {
  const savedOnMount = useRef(getConceptProgress(concept.id));
  const initialSection =
    savedOnMount.current?.sectionId || concept.sections[0]?.id || '';

  const [activeSection, setActiveSection] = useState<string>(initialSection);
  const [visitedSections, setVisitedSections] = useState<string[]>(() => {
    const saved = savedOnMount.current?.visitedSections ?? [];
    if (saved.length > 0) return saved;
    return initialSection ? [initialSection] : [];
  });
  const [resumedLabel, setResumedLabel] = useState<string | null>(null);

  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const visitedRef = useRef(visitedSections);
  visitedRef.current = visitedSections;

  const isRestoringRef = useRef(true);

  // Restore exact scroll position on mount if saved progress exists
  useEffect(() => {
    const saved = savedOnMount.current;
    const hasExplicitSectionHash =
      window.location.hash.length > 1 &&
      !window.location.hash.startsWith('#concept=') &&
      document.getElementById(window.location.hash.slice(1)) !== null;

    if (saved && saved.scrollY > 80 && !hasExplicitSectionHash) {
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top: saved.scrollY,
          behavior: 'instant' as ScrollBehavior,
        });
        const sec = concept.sections.find((s) => s.id === saved.sectionId);
        setResumedLabel(
          sec ? `${sec.number} · ${sec.shortTitle}` : 'your last position'
        );
        window.setTimeout(() => {
          isRestoringRef.current = false;
        }, 200);
      });
    } else {
      if (!hasExplicitSectionHash) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      isRestoringRef.current = false;
    }
  }, [concept.id, concept.sections]);

  // Auto-hide the resumed toast after 5 seconds
  useEffect(() => {
    if (!resumedLabel) return;
    const timer = window.setTimeout(() => setResumedLabel(null), 5000);
    return () => window.clearTimeout(timer);
  }, [resumedLabel]);

  // Track active & visited sections via IntersectionObserver
  useEffect(() => {
    if (concept.sections.length === 0) return;

    const elements = concept.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const currentId = visible[0]?.target.id;
        if (!currentId) return;

        setActiveSection(currentId);
        setVisitedSections((prev) =>
          prev.includes(currentId) ? prev : [...prev, currentId]
        );
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [concept.sections]);

  // Persist scroll position + active section on debounced scroll and tab close
  useEffect(() => {
    let debounceTimer: number | null = null;

    const persistNow = () => {
      if (isRestoringRef.current) return;
      saveConceptProgress(concept.id, {
        scrollY: window.scrollY,
        sectionId: activeSectionRef.current,
        visitedSections: visitedRef.current,
      });
    };

    const handleScroll = () => {
      if (isRestoringRef.current) return;
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(persistNow, 150);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', persistNow);
    window.addEventListener('beforeunload', persistNow);

    return () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', persistNow);
      window.removeEventListener('beforeunload', persistNow);
    };
  }, [concept.id]);

  // Also persist immediately when activeSection or visitedSections updates
  useEffect(() => {
    if (isRestoringRef.current) return;
    saveConceptProgress(concept.id, {
      scrollY: window.scrollY,
      sectionId: activeSection,
      visitedSections,
    });
  }, [concept.id, activeSection, visitedSections]);

  function handleResetProgress() {
    clearConceptProgress(concept.id);
    const firstId = concept.sections[0]?.id ?? '';
    setActiveSection(firstId);
    setVisitedSections(firstId ? [firstId] : []);
    setResumedLabel(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const totalSections = concept.sections.length;
  const completedCount = visitedSections.length;
  const progressPct =
    totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  return (
    <div className="concept-shell">
      <aside className="concept-rail" aria-label="Concept progression">
        <div className="concept-rail__header">
          <div className="concept-rail__kicker">Concept {concept.number}</div>
          <div className="concept-rail__name">{concept.label}</div>

          {totalSections > 0 && (
            <div className="rail-progress">
              <div className="rail-progress__meta mono">
                <span>Progress saved</span>
                <span>
                  {completedCount}/{totalSections}
                </span>
              </div>
              <div className="rail-progress__track" aria-hidden="true">
                <div
                  className="rail-progress__fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <nav className="concept-rail__nav">
          {concept.sections.map((section) => {
            const isActive = activeSection === section.id;
            const isVisited = visitedSections.includes(section.id);
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`rail-link ${isActive ? 'rail-link--active' : ''}`}
                onClick={() => {
                  setActiveSection(section.id);
                  setVisitedSections((prev) =>
                    prev.includes(section.id) ? prev : [...prev, section.id]
                  );
                }}
              >
                <span className="rail-link__num">{section.number}</span>
                <span className="rail-link__content">
                  <span className="rail-link__title-row">
                    <span>{section.shortTitle}</span>
                    {isVisited && !isActive && (
                      <Check
                        size={12}
                        className="rail-link__check"
                        aria-label="Visited"
                      />
                    )}
                  </span>
                  <span className="rail-link__level">{section.level}</span>
                </span>
              </a>
            );
          })}
        </nav>

        <div className="concept-rail__legend">
          <button
            type="button"
            className="btn rail-reset-btn"
            onClick={handleResetProgress}
          >
            <RotateCcw size={12} /> Start from top
          </button>
          <div style={{ marginTop: '0.65rem' }}>
            Position auto-saves locally so you can close and pick up right where
            you left off.
          </div>
        </div>
      </aside>

      <main className="concept-main">
        {resumedLabel && (
          <div className="resume-toast" role="status" aria-live="polite">
            <span className="resume-toast__dot" aria-hidden="true" />
            <span className="mono">Resumed at {resumedLabel}</span>
            <button
              type="button"
              className="resume-toast__action"
              onClick={handleResetProgress}
            >
              Start from top
            </button>
            <button
              type="button"
              className="resume-toast__close"
              aria-label="Dismiss"
              onClick={() => setResumedLabel(null)}
            >
              <X size={14} />
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
