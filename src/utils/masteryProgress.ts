const MASTERY_STORAGE_KEY = 'ai-concept-studio:mastery:v1';
export const MASTERY_EVENT = 'ai-studio:mastery-change';

export interface CheckRecord {
  selectedIndex: number;
  correct: boolean;
}

export interface ConceptMastery {
  completedMissions: string[];
  checks: Record<string, CheckRecord>;
}

interface MasteryStore {
  concepts: Record<string, ConceptMastery>;
}

const EMPTY_CONCEPT: ConceptMastery = {
  completedMissions: [],
  checks: {},
};

function readStore(): MasteryStore {
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return { concepts: {} };
    const parsed = JSON.parse(raw) as Partial<MasteryStore>;
    return {
      concepts:
        parsed.concepts && typeof parsed.concepts === 'object'
          ? parsed.concepts
          : {},
    };
  } catch {
    return { concepts: {} };
  }
}

function writeStore(store: MasteryStore): void {
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(MASTERY_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getConceptMastery(conceptId: string): ConceptMastery {
  const entry = readStore().concepts[conceptId];
  if (!entry) return { completedMissions: [], checks: {} };
  return {
    completedMissions: Array.isArray(entry.completedMissions)
      ? entry.completedMissions
      : [],
    checks:
      entry.checks && typeof entry.checks === 'object' ? entry.checks : {},
  };
}

export function markMissionCompleted(
  conceptId: string,
  missionId: string
): void {
  const store = readStore();
  const current = store.concepts[conceptId] ?? {
    completedMissions: [],
    checks: {},
  };
  if (current.completedMissions.includes(missionId)) return;
  store.concepts[conceptId] = {
    ...current,
    completedMissions: [...current.completedMissions, missionId],
  };
  writeStore(store);
}

export function recordCheckAnswer(
  conceptId: string,
  checkId: string,
  selectedIndex: number,
  correct: boolean
): void {
  const store = readStore();
  const current = store.concepts[conceptId] ?? {
    completedMissions: [],
    checks: {},
  };
  const prev = current.checks[checkId];
  // Preserve a previously solved state unless overwritten with a new selection
  store.concepts[conceptId] = {
    ...current,
    checks: {
      ...current.checks,
      [checkId]: {
        selectedIndex,
        correct: correct || Boolean(prev?.correct),
      },
    },
  };
  writeStore(store);
}

export function clearConceptMastery(conceptId: string): void {
  const store = readStore();
  if (!store.concepts[conceptId]) return;
  delete store.concepts[conceptId];
  writeStore(store);
}

export function getSolvedCheckCount(mastery: ConceptMastery = EMPTY_CONCEPT): number {
  return Object.values(mastery.checks).filter((c) => c.correct).length;
}
