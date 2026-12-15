import type { ComponentType } from 'react';

export type DepthLevel = 'Foundations' | 'Core Mechanics' | 'Deep Dive' | 'Production';

export interface ConceptSection {
  id: string;
  number: string;
  level: DepthLevel;
  title: string;
  shortTitle: string;
}

export interface CheatSheetFormula {
  label: string;
  formula: string;
  note: string;
}

export interface CheatSheetFailureMode {
  name: string;
  symptom: string;
  fix: string;
}

export interface ConceptCheatSheet {
  oneLiner: string;
  mentalModels: { title: string; summary: string }[];
  keyFormulas: CheatSheetFormula[];
  useWhen: string[];
  avoidWhen: string[];
  failureModes: CheatSheetFailureMode[];
}

export interface ConceptDefinition {
  id: string;
  number: string;
  label: string;
  tagline: string;
  status: 'available' | 'coming-soon';
  estimatedMinutes?: number;
  totalMissions?: number;
  totalChecks?: number;
  cheatSheet?: ConceptCheatSheet;
  sections: ConceptSection[];
  Component?: ComponentType;
}
