import { Suspense, useEffect, useState } from 'react';
import { TopNav } from './components/layout/TopNav';
import { ConceptShell } from './components/layout/ConceptShell';
import { CONCEPTS } from './concepts/registry';
import {
  getLastConceptId,
  saveLastConceptId,
} from './utils/readingProgress';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';

function getInitialConceptId(): string {
  const params = new URLSearchParams(window.location.search);
  const queryConcept = params.get('concept');
  if (queryConcept && CONCEPTS.some((c) => c.id === queryConcept)) {
    return queryConcept;
  }

  const hash = window.location.hash.replace('#concept=', '');
  if (CONCEPTS.some((c) => c.id === hash)) {
    return hash;
  }

  const saved = getLastConceptId();
  if (saved && CONCEPTS.some((c) => c.id === saved)) {
    return saved;
  }
  return CONCEPTS[0].id;
}

export function App() {
  const [activeId, setActiveId] = useState<string>(getInitialConceptId);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const activeIndex = Math.max(
    0,
    CONCEPTS.findIndex((c) => c.id === activeId)
  );
  const activeConcept = CONCEPTS[activeIndex] ?? CONCEPTS[0];
  const prevConcept = activeIndex > 0 ? CONCEPTS[activeIndex - 1] : null;
  const nextConcept =
    activeIndex < CONCEPTS.length - 1 ? CONCEPTS[activeIndex + 1] : null;

  useEffect(() => {
    saveLastConceptId(activeConcept.id);
    // Keep URL shareable (?concept=<id>) without breaking explicit #section hashes
    const url = new URL(window.location.href);
    if (url.searchParams.get('concept') !== activeConcept.id) {
      url.searchParams.set('concept', activeConcept.id);
      window.history.replaceState(null, '', url.toString());
    }
  }, [activeConcept.id]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function handleSelectConcept(id: string) {
    // Clear previous section hash when switching to a different concept
    if (id !== activeConcept.id && window.location.hash) {
      const url = new URL(window.location.href);
      url.hash = '';
      url.searchParams.set('concept', id);
      window.history.replaceState(null, '', url.toString());
    }
    setActiveId(id);
  }

  const ActiveComponent = activeConcept.Component;

  return (
    <div>
      <TopNav
        concepts={CONCEPTS}
        activeId={activeConcept.id}
        onSelect={handleSelectConcept}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />

      {ActiveComponent ? (
        <ConceptShell
          key={activeConcept.id}
          concept={activeConcept}
          prevConcept={prevConcept}
          nextConcept={nextConcept}
          onSelectConcept={handleSelectConcept}
        >
          <Suspense
            fallback={
              <div className="concept-loading mono" role="status">
                Loading Concept {activeConcept.number} · {activeConcept.label}...
              </div>
            }
          >
            <ActiveComponent />
          </Suspense>
        </ConceptShell>
      ) : (
        <main className="coming-soon">
          <span className="pill pill--ink">
            Concept {activeConcept.number} · Planned
          </span>
          <h2>{activeConcept.label}</h2>
          <p>{activeConcept.tagline}</p>
          <p style={{ fontSize: '0.9rem' }}>
            This tab is already wired into the studio shell. To implement it,
            follow the 3-step guide in <code>AGENTS.md</code> and drop a module
            into <code>src/concepts/{activeConcept.id}/</code>.
          </p>
        </main>
      )}
    </div>
  );
}
