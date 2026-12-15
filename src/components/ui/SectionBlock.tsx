import type { ReactNode } from 'react';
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
  return (
    <section id={id} className="section-block">
      <header className="section-block__header">
        <span className="section-block__num">{number}</span>
        <h2 className="section-block__title">{title}</h2>
        <span className={`pill ${LEVEL_PILL_CLASS[level]}`}>{level}</span>
      </header>
      {children}
    </section>
  );
}
