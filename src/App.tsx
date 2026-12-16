import { Suspense, useEffect, useState } from 'react';
import { TopNav } from './components/layout/TopNav';
import { ConceptShell } from './components/layout/ConceptShell';
import { VisualAtlasHome } from './components/home/VisualAtlasHome';
import { CONCEPTS } from './concepts/registry';
import { saveLastConceptId } from './utils/readingProgress';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';

function getInitialActiveConceptId(): string | null {
  const params = new URLSearchParams(window.location.search);
  const queryConcept = params.get('concept');
  if (queryConcept && CONCEPTS.some((c) => c.id === queryConcept)) {
    return queryConcept;
  }

  const hash = window.location.hash.replace('#concept=', '');
  if (CONCEPTS.some((c) => c.id === hash)) {
    return hash;
  }

  // Default to the Visual Atlas Home (which offers 1-click Continue if prior progress exists)
  return null;
}

export function App() {
  const [activeId, setActiveId] = useState<string | null>(
    getInitialActiveConceptId
  );
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const activeIndex = activeId
    ? CONCEPTS.findIndex((c) => c.id === activeId)
    : -1;
  const activeConcept = activeIndex >= 0 ? CONCEPTS[activeIndex] : null;
  const prevConcept =
    activeIndex > 0 ? CONCEPTS[activeIndex - 1] : null;
  const nextConcept =
    activeIndex >= 0 && activeIndex < CONCEPTS.length - 1
      ? CONCEPTS[activeIndex + 1]
      : null;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeConcept) {
      saveLastConceptId(activeConcept.id);
      if (url.searchParams.get('concept') !== activeConcept.id) {
        url.searchParams.set('concept', activeConcept.id);
        window.history.replaceState(null, '', url.toString());
      }
    } else if (url.searchParams.has('concept')) {
      url.searchParams.delete('concept');
      url.hash = '';
      window.history.replaceState(null, '', url.toString());
    }
  }, [activeConcept]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function handleSelectConcept(id: string) {
    if (id !== activeId && window.location.hash) {
      const url = new URL(window.location.href);
      url.hash = '';
      url.searchParams.set('concept', id);
      window.history.replaceState(null, '', url.toString());
    }
    setActiveId(id);
  }

  function handleGoHome() {
    setActiveId(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  const ActiveComponent = activeConcept?.Component;

  return (
    <div>
      <TopNav
        concepts={CONCEPTS}
        activeId={activeConcept?.id ?? null}
        onSelect={handleSelectConcept}
        onGoHome={handleGoHome}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />

      {!activeConcept ? (
        <VisualAtlasHome
          concepts={CONCEPTS}
          onSelectConcept={handleSelectConcept}
        />
      ) : ActiveComponent ? (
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
        </main>
      )}
    </div>
  );
}
