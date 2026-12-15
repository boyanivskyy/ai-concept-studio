const STORAGE_KEY = 'ai-concept-studio:progress:v1';

export interface ConceptProgress {
  scrollY: number;
  sectionId: string;
  visitedSections: string[];
  updatedAt: number;
}

export interface StudioProgress {
  lastConceptId: string;
  concepts: Record<string, ConceptProgress>;
}

function readStore(): StudioProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { lastConceptId: '', concepts: {} };
    }
    const parsed = JSON.parse(raw) as Partial<StudioProgress>;
    return {
      lastConceptId:
        typeof parsed.lastConceptId === 'string' ? parsed.lastConceptId : '',
      concepts:
        parsed.concepts && typeof parsed.concepts === 'object'
          ? parsed.concepts
          : {},
    };
  } catch {
    return { lastConceptId: '', concepts: {} };
  }
}

function writeStore(data: StudioProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getLastConceptId(): string | null {
  const id = readStore().lastConceptId;
  return id || null;
}

export function saveLastConceptId(conceptId: string): void {
  const store = readStore();
  store.lastConceptId = conceptId;
  writeStore(store);
}

export function getConceptProgress(conceptId: string): ConceptProgress | null {
  return readStore().concepts[conceptId] ?? null;
}

export function saveConceptProgress(
  conceptId: string,
  update: {
    scrollY: number;
    sectionId: string;
    visitedSections: string[];
  }
): void {
  const store = readStore();
  store.lastConceptId = conceptId;
  store.concepts[conceptId] = {
    scrollY: Math.max(0, Math.round(update.scrollY)),
    sectionId: update.sectionId,
    visitedSections: update.visitedSections,
    updatedAt: Date.now(),
  };
  writeStore(store);
}

export function clearConceptProgress(conceptId: string): void {
  const store = readStore();
  delete store.concepts[conceptId];
  writeStore(store);
}
