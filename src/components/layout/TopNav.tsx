import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';
import type { ThemeMode } from '../../utils/theme';
import { getConceptProgress } from '../../utils/readingProgress';
import {
  getConceptMastery,
  getSolvedCheckCount,
  MASTERY_EVENT,
} from '../../utils/masteryProgress';

interface TopNavProps {
  concepts: ConceptDefinition[];
  activeId: string;
  onSelect: (id: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function TopNav({
  concepts,
  activeId,
  onSelect,
  theme,
  onToggleTheme,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [, setMasteryTick] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeIndex = Math.max(
    0,
    concepts.findIndex((c) => c.id === activeId)
  );
  const activeConcept = concepts[activeIndex] ?? concepts[0];
  const prevConcept = activeIndex > 0 ? concepts[activeIndex - 1] : null;
  const nextConcept =
    activeIndex < concepts.length - 1 ? concepts[activeIndex + 1] : null;

  // Refresh progress badges whenever mastery updates
  useEffect(() => {
    const sync = () => setMasteryTick((t) => t + 1);
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut to open curriculum switcher + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen((open) => !open);
      } else if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      setQuery('');
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [menuOpen]);

  const filteredConcepts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return concepts;
    return concepts.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.number.includes(q) ||
        c.sections.some((s) => s.title.toLowerCase().includes(q))
    );
  }, [concepts, query]);

  function handleSelect(id: string) {
    onSelect(id);
    setMenuOpen(false);
  }

  return (
    <>
      <header className="top-nav">
        <div className="top-nav__left">
          <div className="top-nav__brand">
            <div className="top-nav__mark" aria-hidden="true" />
            <span className="top-nav__title">AI Concept Studio</span>
          </div>

          <span className="top-nav__divider" aria-hidden="true" />

          <button
            type="button"
            className={`concept-switcher ${
              menuOpen ? 'concept-switcher--open' : ''
            }`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            aria-label="Switch AI concept"
          >
            <LayoutGrid size={14} className="concept-switcher__icon" aria-hidden="true" />
            <span className="concept-switcher__num mono">
              {activeConcept.number}
            </span>
            <span className="concept-switcher__label">{activeConcept.label}</span>
            <span className="concept-switcher__count mono">
              /{String(concepts.length).padStart(2, '0')}
            </span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="top-nav__right">
          <div className="top-nav__stepper" role="group" aria-label="Sequential concept navigation">
            <button
              type="button"
              className="stepper-btn"
              disabled={!prevConcept}
              onClick={() => prevConcept && handleSelect(prevConcept.id)}
              title={
                prevConcept
                  ? `Previous: ${prevConcept.number} ${prevConcept.label}`
                  : 'First concept'
              }
              aria-label="Previous concept"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="stepper-btn"
              disabled={!nextConcept}
              onClick={() => nextConcept && handleSelect(nextConcept.id)}
              title={
                nextConcept
                  ? `Next: ${nextConcept.number} ${nextConcept.label}`
                  : 'Last concept'
              }
              aria-label="Next concept"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <button
            type="button"
            className="kbd-trigger mono"
            onClick={() => setMenuOpen(true)}
            title="Browse all topics (Cmd+K / Ctrl+K)"
          >
            <Search size={13} aria-hidden="true" />
            <span>Topics</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span className="mono">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      {menuOpen && (
        <div
          className="curriculum-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="AI Concept Studio Curriculum"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="curriculum-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="curriculum-modal__header">
              <div className="curriculum-search">
                <Search size={15} className="curriculum-search__icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to a concept or topic (e.g. RAG, KV Cache, JSON, Evals)..."
                  className="curriculum-search__input"
                />
                {query && (
                  <button
                    type="button"
                    className="curriculum-search__clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <button
                type="button"
                className="btn curriculum-modal__close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close curriculum menu"
              >
                <X size={14} /> Esc
              </button>
            </div>

            <div className="curriculum-modal__body">
              <div className="curriculum-meta mono">
                <span>
                  CURRICULUM · {filteredConcepts.length} OF {concepts.length} CONCEPTS
                </span>
                <span>Progress &amp; mastery auto-saved locally</span>
              </div>

              {filteredConcepts.length === 0 ? (
                <div className="curriculum-empty">
                  No concepts match “{query}”. Try searching for RAG, Attention,
                  Agents, Tokenization, Evals, or Streaming.
                </div>
              ) : (
                <div className="curriculum-grid">
                  {filteredConcepts.map((concept) => {
                    const isActive = concept.id === activeConcept.id;
                    const progress = getConceptProgress(concept.id);
                    const visited = progress?.visitedSections.length ?? 0;
                    const totalSections = concept.sections.length;

                    const mastery = getConceptMastery(concept.id);
                    const totalMastery =
                      (concept.totalMissions ?? 0) + (concept.totalChecks ?? 0);
                    const solvedMastery =
                      mastery.completedMissions.length +
                      getSolvedCheckCount(mastery);
                    const isMastered =
                      totalMastery > 0 && solvedMastery >= totalMastery;

                    return (
                      <button
                        key={concept.id}
                        type="button"
                        className={`curriculum-card ${
                          isActive ? 'curriculum-card--active' : ''
                        }`}
                        onClick={() => handleSelect(concept.id)}
                      >
                        <div className="curriculum-card__top">
                          <span className="curriculum-card__num mono">
                            {concept.number}
                          </span>
                          <div className="curriculum-card__badges mono">
                            {concept.estimatedMinutes && (
                              <span className="curriculum-badge">
                                <Clock size={11} aria-hidden="true" />
                                {concept.estimatedMinutes}m
                              </span>
                            )}
                            {isMastered ? (
                              <span className="curriculum-badge curriculum-badge--done">
                                <CheckCircle2 size={11} aria-hidden="true" />
                                Mastered
                              </span>
                            ) : (
                              totalMastery > 0 &&
                              solvedMastery > 0 && (
                                <span className="curriculum-badge curriculum-badge--progress">
                                  {solvedMastery}/{totalMastery} solved
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        <div className="curriculum-card__title">
                          {concept.label}
                          {isActive && (
                            <span className="curriculum-card__current mono">
                              CURRENT
                            </span>
                          )}
                        </div>

                        <div className="curriculum-card__tagline">
                          {concept.tagline}
                        </div>

                        <div className="curriculum-card__footer mono">
                          <span>
                            {visited}/{totalSections} sections read
                          </span>
                          <span className="curriculum-card__go">Open →</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
