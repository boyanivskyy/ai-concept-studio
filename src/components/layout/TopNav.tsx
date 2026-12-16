import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  LayoutGrid,
  Moon,
  Search,
  Sun,
  Wrench,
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
import { GLOSSARY_ENTRIES } from '../../data/glossary';
import { BrandLogo } from '../ui/BrandLogo';

interface TopNavProps {
  concepts: ConceptDefinition[];
  activeId: string | null;
  isIncidentsActive?: boolean;
  onSelect: (id: string) => void;
  onGoHome: () => void;
  onOpenIncidents: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

type ModalTab = 'grid' | 'stack' | 'glossary';

const STACK_LAYERS: Array<{
  layer: string;
  subtitle: string;
  conceptIds: string[];
}> = [
  {
    layer: 'Layer 3 · Product, Tools & Autonomy',
    subtitle: 'Agent loops, standardized MCP tools, and streamed React UI',
    conceptIds: ['agents', 'mcp', 'streaming'],
  },
  {
    layer: 'Layer 2 · Grounding & Verification',
    subtitle: 'Private data retrieval and CI regression tests that make AI reliable',
    conceptIds: ['rag', 'evals'],
  },
  {
    layer: 'Layer 1 · Model Core, Adaptation & Hardware',
    subtitle: 'Tokens, self-attention, LoRA adapters, quantization & WebGPU',
    conceptIds: ['tokenization', 'attention', 'finetuning', 'inference'],
  },
];

export function TopNav({
  concepts,
  activeId,
  isIncidentsActive = false,
  onSelect,
  onGoHome,
  onOpenIncidents,
  theme,
  onToggleTheme,
}: TopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>('grid');
  const [query, setQuery] = useState('');
  const [, setMasteryTick] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeIndex = activeId
    ? concepts.findIndex((c) => c.id === activeId)
    : -1;
  const activeConcept = activeIndex >= 0 ? concepts[activeIndex] : null;
  const prevConcept = activeIndex > 0 ? concepts[activeIndex - 1] : null;
  const nextConcept =
    activeIndex >= 0 && activeIndex < concepts.length - 1
      ? concepts[activeIndex + 1]
      : null;

  useEffect(() => {
    const sync = () => setMasteryTick((t) => t + 1);
    window.addEventListener(MASTERY_EVENT, sync);
    return () => window.removeEventListener(MASTERY_EVENT, sync);
  }, []);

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

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        (g.expansion && g.expansion.toLowerCase().includes(q)) ||
        g.definition.toLowerCase().includes(q)
    );
  }, [query]);

  function handleSelect(id: string) {
    if (!concepts.some((c) => c.id === id)) return;
    onSelect(id);
    setMenuOpen(false);
  }

  return (
    <>
      <header className="top-nav">
        <div className="top-nav__left">
          <button
            type="button"
            className="brand-home-btn"
            onClick={onGoHome}
            title="AI Visuals Home & Atlas"
            aria-label="Go to AI Visuals Home Atlas"
          >
            <BrandLogo />
          </button>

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
            {activeConcept ? (
              <>
                <span className="concept-switcher__num mono">
                  {activeConcept.number}
                </span>
                <span className="concept-switcher__label">
                  {activeConcept.label}
                </span>
                <span className="concept-switcher__count mono">
                  /{String(concepts.length).padStart(2, '0')}
                </span>
              </>
            ) : (
              <>
                <span className="concept-switcher__num mono">ATLAS</span>
                <span className="concept-switcher__label">
                  All {concepts.length} Concepts
                </span>
              </>
            )}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="top-nav__right">
          <button
            type="button"
            className={`nav-lab-btn mono ${
              isIncidentsActive ? 'nav-lab-btn--active' : ''
            }`}
            onClick={onOpenIncidents}
            title="Debug 4 Broken Production AI Systems"
          >
            <Wrench size={13} aria-hidden="true" />
            <span>Incident Lab</span>
          </button>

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
            title="Browse all topics, stack map, and glossary (Cmd+K / Ctrl+K)"
          >
            <Search size={13} aria-hidden="true" />
            <span>Explore</span>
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
          aria-label="AI Visuals Curriculum"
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
                  placeholder={
                    modalTab === 'glossary'
                      ? 'Search glossary terms (HNSW, RoPE, KV Cache, LoRA, TTFT)...'
                      : 'Jump to a concept or topic (RAG, KV Cache, JSON, Evals, LoRA)...'
                  }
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

            <div className="curriculum-tabs">
              <button
                type="button"
                className={`curriculum-tab ${modalTab === 'grid' ? 'curriculum-tab--active' : ''}`}
                onClick={() => setModalTab('grid')}
              >
                <LayoutGrid size={13} aria-hidden="true" />
                <span>All Concepts ({concepts.length})</span>
              </button>
              <button
                type="button"
                className={`curriculum-tab ${modalTab === 'stack' ? 'curriculum-tab--active' : ''}`}
                onClick={() => setModalTab('stack')}
              >
                <Layers size={13} aria-hidden="true" />
                <span>AI Stack Map</span>
              </button>
              <button
                type="button"
                className={`curriculum-tab ${modalTab === 'glossary' ? 'curriculum-tab--active' : ''}`}
                onClick={() => setModalTab('glossary')}
              >
                <BookMarked size={13} aria-hidden="true" />
                <span>Glossary ({GLOSSARY_ENTRIES.length})</span>
              </button>
            </div>

            <div className="curriculum-modal__body">
              {modalTab === 'grid' && (
                <>
                  <div className="curriculum-meta mono">
                    <span>
                      CURRICULUM · {filteredConcepts.length} OF {concepts.length} CONCEPTS
                    </span>
                    <span>Progress &amp; mastery auto-saved locally</span>
                  </div>

                  {filteredConcepts.length === 0 ? (
                    <div className="curriculum-empty">
                      No concepts match “{query}”. Try searching for RAG, Attention,
                      Agents, Tokenization, Evals, Streaming, or Fine-Tuning.
                    </div>
                  ) : (
                    <div className="curriculum-grid">
                      {filteredConcepts.map((concept) => {
                        const isActive = concept.id === activeConcept?.id;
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
                </>
              )}

              {modalTab === 'stack' && (
                <div className="stack-map">
                  <div className="curriculum-meta mono">
                    <span>HOW MODERN AI SYSTEMS STACK TOGETHER</span>
                    <span>Click any block to jump in</span>
                  </div>
                  {STACK_LAYERS.map((tier, idx) => {
                    const layerConcepts = tier.conceptIds
                      .map((id) => concepts.find((c) => c.id === id))
                      .filter((c): c is ConceptDefinition => Boolean(c));

                    return (
                      <div key={tier.layer} className="stack-layer">
                        <div className="stack-layer__head">
                          <span className="stack-layer__name mono">{tier.layer}</span>
                          <span className="stack-layer__sub">{tier.subtitle}</span>
                        </div>
                        <div className="stack-layer__nodes">
                          {layerConcepts.map((c) => {
                            const isActive = c.id === activeConcept?.id;
                            const mastery = getConceptMastery(c.id);
                            const totalM =
                              (c.totalMissions ?? 0) + (c.totalChecks ?? 0);
                            const solvedM =
                              mastery.completedMissions.length +
                              getSolvedCheckCount(mastery);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                className={`stack-node ${
                                  isActive ? 'stack-node--active' : ''
                                }`}
                                onClick={() => handleSelect(c.id)}
                              >
                                <span className="mono stack-node__num">{c.number}</span>
                                <span className="stack-node__title">{c.label}</span>
                                {totalM > 0 && (
                                  <span className="mono stack-node__stat">
                                    {solvedM}/{totalM}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {idx < STACK_LAYERS.length - 1 && (
                          <div className="stack-arrow mono" aria-hidden="true">
                            ↑ built on top of ↑
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {modalTab === 'glossary' && (
                <>
                  <div className="curriculum-meta mono">
                    <span>
                      AI ENGINEERING GLOSSARY · {filteredGlossary.length} TERMS
                    </span>
                    <span>Click a concept badge to study it deeply</span>
                  </div>
                  <div className="glossary-list">
                    {filteredGlossary.map((entry) => {
                      const hasConcept = concepts.some(
                        (c) => c.id === entry.conceptId
                      );
                      return (
                        <div key={entry.id} className="glossary-row">
                          <div className="glossary-row__head">
                            <div>
                              <strong className="glossary-row__term">
                                {entry.term}
                              </strong>
                              {entry.expansion && (
                                <span className="glossary-row__exp">
                                  {' '}
                                  — {entry.expansion}
                                </span>
                              )}
                            </div>
                            {hasConcept && (
                              <button
                                type="button"
                                className="glossary-row__link mono"
                                onClick={() => handleSelect(entry.conceptId)}
                              >
                                {entry.conceptLabel} →
                              </button>
                            )}
                          </div>
                          <div className="glossary-row__def">
                            {entry.definition}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
