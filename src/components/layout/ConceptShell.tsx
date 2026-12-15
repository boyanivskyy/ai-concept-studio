import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';
import {
  clearConceptProgress,
  getConceptProgress,
  saveConceptProgress,
} from '../../utils/readingProgress';
import {
  clearConceptMastery,
  getConceptMastery,
  getSolvedCheckCount,
  MASTERY_EVENT,
  type ConceptMastery,
} from '../../utils/masteryProgress';
import { CheatSheetDrawer } from '../ui/CheatSheetDrawer';

interface ConceptShellProps {
  concept: ConceptDefinition;
  prevConcept?: ConceptDefinition | null;
  nextConcept?: ConceptDefinition | null;
  onSelectConcept?: (id: string) => void;
  children: ReactNode;
}

export function ConceptShell({
  concept,
  prevConcept = null,
  nextConcept = null,
  onSelectConcept,
  children,
}: ConceptShellProps) {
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
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [mastery, setMastery] = useState<ConceptMastery>(() =>
    getConceptMastery(concept.id)
  );

  // Sync live mastery state when any lab mission or quick check updates
  useEffect(() => {
    const sync = () => setMastery(getConceptMastery(concept.id));
    sync();
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, [concept.id]);

  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const visitedRef = useRef(visitedSections);
  visitedRef.current = visitedSections;

  const railRef = useRef<HTMLElement | null>(null);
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

  // Keep the active section item visible inside the left rail when it scrolls out of view
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !activeSection) return;
    if (rail.scrollHeight <= rail.clientHeight) return;

    const activeEl = rail.querySelector<HTMLElement>(
      `[data-section-id="${activeSection}"]`
    );
    if (!activeEl) return;

    const railRect = rail.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    const pad = 24;

    if (itemRect.top < railRect.top + pad) {
      const targetTop = Math.max(
        0,
        rail.scrollTop + (itemRect.top - railRect.top) - pad
      );
      rail.scrollTo({
        top: targetTop,
        behavior: isRestoringRef.current ? ('instant' as ScrollBehavior) : 'smooth',
      });
    } else if (itemRect.bottom > railRect.bottom - pad) {
      const targetTop =
        rail.scrollTop + (itemRect.bottom - railRect.bottom) + pad;
      rail.scrollTo({
        top: targetTop,
        behavior: isRestoringRef.current ? ('instant' as ScrollBehavior) : 'smooth',
      });
    }
  }, [activeSection]);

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

  function handleResetMastery() {
    clearConceptMastery(concept.id);
    setMastery({ completedMissions: [], checks: {} });
  }

  const totalSections = concept.sections.length;
  const completedCount = visitedSections.length;
  const progressPct =
    totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  const totalMissions = concept.totalMissions ?? 0;
  const solvedMissions = mastery.completedMissions.length;
  const totalChecks = concept.totalChecks ?? 0;
  const solvedChecks = getSolvedCheckCount(mastery);
  const totalMasteryItems = totalMissions + totalChecks;
  const solvedMasteryItems = solvedMissions + solvedChecks;
  const masteryPct =
    totalMasteryItems > 0
      ? Math.min(100, Math.round((solvedMasteryItems / totalMasteryItems) * 100))
      : 0;

  return (
    <div className="concept-shell">
      <aside
        ref={railRef}
        className="concept-rail"
        aria-label="Concept progression"
      >
        <div className="concept-rail__header">
          <div className="concept-rail__kicker">Concept {concept.number}</div>
          <div className="concept-rail__name">{concept.label}</div>

          {totalSections > 0 && (
            <div className="rail-progress">
              <div className="rail-progress__meta mono">
                <span>Reading</span>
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

          {totalMasteryItems > 0 && (
            <div className="rail-progress rail-progress--mastery">
              <div className="rail-progress__meta mono">
                <span>Mastery</span>
                <span>
                  {solvedMasteryItems}/{totalMasteryItems}
                </span>
              </div>
              <div className="rail-progress__track" aria-hidden="true">
                <div
                  className="rail-progress__fill rail-progress__fill--green"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <div className="rail-mastery-sub mono">
                <span>
                  Labs {solvedMissions}/{totalMissions}
                </span>
                <span>·</span>
                <span>
                  Checks {solvedChecks}/{totalChecks}
                </span>
              </div>
            </div>
          )}

          {concept.cheatSheet && (
            <button
              type="button"
              className="btn rail-sheet-btn"
              onClick={() => setSheetOpen(true)}
            >
              <BookOpen size={13} aria-hidden="true" />
              <span>1-Page Cheat Sheet</span>
            </button>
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
                data-section-id={section.id}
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
          <div className="rail-actions">
            <button
              type="button"
              className="btn rail-reset-btn"
              onClick={handleResetProgress}
            >
              <RotateCcw size={12} /> Start from top
            </button>
            {solvedMasteryItems > 0 && (
              <button
                type="button"
                className="btn rail-reset-btn"
                onClick={handleResetMastery}
              >
                <Sparkles size={12} /> Reset mastery
              </button>
            )}
          </div>
          <div style={{ marginTop: '0.65rem' }}>
            Reading position &amp; mastery auto-save locally.
          </div>
        </div>
      </aside>

      <main className="concept-main">
        {concept.cheatSheet && (
          <div className="mobile-sheet-bar">
            <button
              type="button"
              className="btn"
              onClick={() => setSheetOpen(true)}
            >
              <BookOpen size={13} aria-hidden="true" />
              <span>1-Page Cheat Sheet</span>
            </button>
            {totalMasteryItems > 0 && (
              <span className="mono mobile-sheet-bar__stat">
                Mastery {solvedMasteryItems}/{totalMasteryItems}
              </span>
            )}
          </div>
        )}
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

        {/* End-of-Concept Continuation Footer */}
        <footer className="concept-footer" aria-label="Continue learning">
          <div className="concept-footer__summary">
            <div>
              <div className="concept-footer__kicker mono">
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>End of Concept {concept.number} · {concept.label}</span>
              </div>
              <div className="concept-footer__status">
                {totalMasteryItems > 0 ? (
                  <>
                    Mastery: <strong>{solvedMasteryItems}/{totalMasteryItems}</strong>{' '}
                    <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                      (Labs {solvedMissions}/{totalMissions} · Checks {solvedChecks}/{totalChecks})
                    </span>
                  </>
                ) : (
                  'Ready for the next topic?'
                )}
              </div>
            </div>

            {concept.cheatSheet && (
              <button
                type="button"
                className="btn"
                onClick={() => setSheetOpen(true)}
              >
                <BookOpen size={13} aria-hidden="true" /> Review 1-Page Cheat Sheet
              </button>
            )}
          </div>

          <div className="concept-footer__nav">
            {prevConcept && onSelectConcept ? (
              <button
                type="button"
                className="footer-nav-card footer-nav-card--prev"
                onClick={() => onSelectConcept(prevConcept.id)}
              >
                <span className="footer-nav-card__eyebrow mono">
                  <ArrowLeft size={13} aria-hidden="true" /> Previous Topic
                </span>
                <span className="footer-nav-card__title">
                  <span className="mono footer-nav-card__num">{prevConcept.number}</span>{' '}
                  {prevConcept.label}
                </span>
                <span className="footer-nav-card__tagline">
                  {prevConcept.tagline}
                </span>
              </button>
            ) : (
              <div aria-hidden="true" />
            )}

            {nextConcept && onSelectConcept ? (
              <button
                type="button"
                className="footer-nav-card footer-nav-card--next"
                onClick={() => onSelectConcept(nextConcept.id)}
              >
                <span className="footer-nav-card__eyebrow mono">
                  Up Next · {nextConcept.estimatedMinutes ? `~${nextConcept.estimatedMinutes} min` : 'Continue'}{' '}
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
                <span className="footer-nav-card__title">
                  <span className="mono footer-nav-card__num">{nextConcept.number}</span>{' '}
                  {nextConcept.label}
                </span>
                <span className="footer-nav-card__tagline">
                  {nextConcept.tagline}
                </span>
              </button>
            ) : (
              <div className="footer-nav-card footer-nav-card--done">
                <span className="footer-nav-card__eyebrow mono">
                  Curriculum Complete
                </span>
                <span className="footer-nav-card__title">
                  You reached the end of the studio!
                </span>
                <span className="footer-nav-card__tagline">
                  Press ⌘K anytime to revisit any concept or test your mastery.
                </span>
              </div>
            )}
          </div>
        </footer>
      </main>

      <CheatSheetDrawer
        concept={concept}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
