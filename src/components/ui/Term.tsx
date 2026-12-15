import { useState, type ReactNode } from 'react';
import { GLOSSARY_MAP } from '../../data/glossary';

interface TermProps {
  id: string;
  children?: ReactNode;
}

export function Term({ id, children }: TermProps) {
  const [open, setOpen] = useState(false);
  const entry = GLOSSARY_MAP[id];

  if (!entry) return <>{children ?? id}</>;

  return (
    <span
      className="glossary-term"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="glossary-term__trigger"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
      >
        {children ?? entry.term}
      </button>
      {open && (
        <span className="glossary-term__popover" role="tooltip">
          <span className="glossary-term__title">
            {entry.term}
            {entry.expansion && (
              <span className="glossary-term__exp"> · {entry.expansion}</span>
            )}
          </span>
          <span className="glossary-term__def">{entry.definition}</span>
        </span>
      )}
    </span>
  );
}
