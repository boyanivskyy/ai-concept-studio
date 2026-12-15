import type { ComponentType } from 'react';

export type DepthLevel = 'Foundations' | 'Core Mechanics' | 'Deep Dive' | 'Production';

export interface ConceptSection {
  id: string;
  number: string;
  level: DepthLevel;
  title: string;
  shortTitle: string;
}

export interface ConceptDefinition {
  id: string;
  number: string;
  label: string;
  tagline: string;
  status: 'available' | 'coming-soon';
  sections: ConceptSection[];
  Component?: ComponentType;
}
