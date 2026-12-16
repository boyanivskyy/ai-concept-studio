import { Suspense, useEffect, useState } from 'react';
import { TopNav } from './components/layout/TopNav';
import { ConceptShell } from './components/layout/ConceptShell';
import { VisualAtlasHome } from './components/home/VisualAtlasHome';
import { IncidentLabPage } from './components/incidents/IncidentLabPage';
import { CONCEPTS } from './concepts/registry';
import { saveLastConceptId } from './utils/readingProgress';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';

type AppRoute =
  | { view: 'home' }
  | { view: 'incidents' }
  | { view: 'concept'; conceptId: string };

function getInitialRoute(): AppRoute {
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'incidents') {
    return { view: 'incidents' };
  }

  const queryConcept = params.get('concept');
  if (queryConcept && CONCEPTS.some((c) => c.id === queryConcept)) {
    return { view: 'concept', conceptId: queryConcept };
  }

  const hash = window.location.hash.replace('#concept=', '');
  if (CONCEPTS.some((c) => c.id === hash)) {
    return { view: 'concept', conceptId: hash };
  }

  return { view: 'home' };
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const activeId = route.view === 'concept' ? route.conceptId : null;
  const activeIndex = activeId
    ? CONCEPTS.findIndex((c) => c.id === activeId)
    : -1;
  const activeConcept = activeIndex >= 0 ? CONCEPTS[activeIndex] : null;
  const prevConcept = activeIndex > 0 ? CONCEPTS[activeIndex - 1] : null;
  const nextConcept =
    activeIndex >= 0 && activeIndex < CONCEPTS.length - 1
      ? CONCEPTS[activeIndex + 1]
      : null;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (route.view === 'concept' && activeConcept) {
      saveLastConceptId(activeConcept.id);
      url.searchParams.delete('view');
      if (url.searchParams.get('concept') !== activeConcept.id) {
        url.searchParams.set('concept', activeConcept.id);
        window.history.replaceState(null, '', url.toString());
      }
    } else if (route.view === 'incidents') {
      url.searchParams.delete('concept');
      url.hash = '';
      url.searchParams.set('view', 'incidents');
      window.history.replaceState(null, '', url.toString());
    } else {
      if (url.searchParams.has('concept') || url.searchParams.has('view')) {
        url.searchParams.delete('concept');
        url.searchParams.delete('view');
        url.hash = '';
        window.history.replaceState(null, '', url.toString());
      }
    }
  }, [route, activeConcept]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function handleSelectConcept(id: string) {
    if (id !== activeId && window.location.hash) {
      const url = new URL(window.location.href);
      url.hash = '';
      url.searchParams.delete('view');
      url.searchParams.set('concept', id);
      window.history.replaceState(null, '', url.toString());
    }
    setRoute({ view: 'concept', conceptId: id });
  }

  function handleGoHome() {
    setRoute({ view: 'home' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleOpenIncidents() {
    setRoute({ view: 'incidents' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  const ActiveComponent = activeConcept?.Component;

  return (
    <div>
      <TopNav
        concepts={CONCEPTS}
        activeId={activeConcept?.id ?? null}
        isIncidentsActive={route.view === 'incidents'}
        onSelect={handleSelectConcept}
        onGoHome={handleGoHome}
        onOpenIncidents={handleOpenIncidents}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
      />

      {route.view === 'home' ? (
        <VisualAtlasHome
          concepts={CONCEPTS}
          onSelectConcept={handleSelectConcept}
          onOpenIncidents={handleOpenIncidents}
        />
      ) : route.view === 'incidents' ? (
        <IncidentLabPage
          onOpenConcept={handleSelectConcept}
          onGoHome={handleGoHome}
        />
      ) : ActiveComponent && activeConcept ? (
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
      ) : null}
    </div>
  );
}
