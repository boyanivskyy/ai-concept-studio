import { Moon, Sun } from 'lucide-react';
import type { ConceptDefinition } from '../../concepts/types';
import type { ThemeMode } from '../../utils/theme';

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
  return (
    <header className="top-nav">
      <div className="top-nav__brand">
        <div className="top-nav__mark" aria-hidden="true" />
        <span className="top-nav__title">AI Concept Studio</span>
      </div>

      <div className="top-nav__right">
        <nav className="top-nav__tabs" aria-label="AI Concepts">
          {concepts.map((concept) => {
            const isActive = concept.id === activeId;
            return (
              <button
                key={concept.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`concept-tab ${isActive ? 'concept-tab--active' : ''}`}
                onClick={() => onSelect(concept.id)}
              >
                <span className="concept-tab__num">{concept.number}</span>
                <span>{concept.label}</span>
                {concept.status === 'coming-soon' && (
                  <span className="concept-tab__soon">Soon</span>
                )}
              </button>
            );
          })}
        </nav>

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
  );
}
