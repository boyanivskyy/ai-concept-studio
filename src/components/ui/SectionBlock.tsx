import { useState, type ReactNode } from 'react';
import { Check, Link2 } from 'lucide-react';
import type { DepthLevel } from '../../concepts/types';

interface SectionBlockProps {
  id: string;
  number: string;
  level: DepthLevel;
  title: string;
  children: ReactNode;
}

const LEVEL_PILL_CLASS: Record<DepthLevel, string> = {
  Foundations: 'pill--green',
  'Core Mechanics': 'pill--blue',
  'Deep Dive': 'pill--amber',
  Production: 'pill--red',
};

export function SectionBlock({
  id,
  number,
  level,
  title,
  children,
}: SectionBlockProps) {
  const [copied, setCopied] = useState(false);

  function handleCopyLink() {
    const url = new URL(window.location.href);
    url.hash = id;
    const shareUrl = url.toString();
    window.history.replaceState(null, '', shareUrl);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <section id={id} className="section-block">
      <header className="section-block__header">
        <span className="section-block__num">{number}</span>
        <h2 className="section-block__title">{title}</h2>
        <div className="section-block__meta">
          <span className={`pill ${LEVEL_PILL_CLASS[level]}`}>{level}</span>
          <button
            type="button"
            className={`section-copy-btn ${copied ? 'section-copy-btn--copied' : ''}`}
            onClick={handleCopyLink}
            title="Copy direct link to this section"
            aria-label={`Copy direct link to ${title}`}
          >
            {copied ? <Check size={13} /> : <Link2 size={13} />}
          </button>
        </div>
      </header>
      {children}
    </section>
  );
}
