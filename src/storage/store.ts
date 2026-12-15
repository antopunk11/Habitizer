import type { AppState, JourneyProgress, Settings } from '../domain/types';

const KEY = 'habitizer:state';

export const defaultSettings = (): Settings => ({ reminderTime: null, reminderOffered: false });

export const emptyState = (): AppState => ({
  version: 1,
  progress: null,
  settings: defaultSettings(),
  completedJourneys: [],
});

/**
 * Persistencia local (localStorage) detrás de esta interfaz.
 * Si más adelante hace falta IndexedDB o sincronización, solo cambia este archivo.
 */
export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseState(raw) : emptyState();
  } catch {
    return emptyState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Almacenamiento lleno o bloqueado: la app sigue funcionando en memoria.
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

/** Valida lo mínimo imprescindible; lanza si el archivo no es de Habitizer. */
export function parseState(raw: string): AppState {
  const data = JSON.parse(raw) as Partial<AppState> | null;
  if (!data || data.version !== 1 || !('progress' in data)) {
    throw new Error('Archivo no válido');
  }
  const p = data.progress;
  if (p !== null && (typeof p?.journeyId !== 'string' || typeof p.logs !== 'object')) {
    throw new Error('Archivo no válido');
  }
  return {
    version: 1,
    progress: p ? normalizeProgress(p) : null,
    settings: { ...defaultSettings(), ...data.settings },
    completedJourneys: Array.isArray(data.completedJourneys) ? data.completedJourneys : [],
  };
}

/** Rellena campos añadidos después, para que los datos guardados con versiones anteriores sigan valiendo. */
function normalizeProgress(p: JourneyProgress): JourneyProgress {
  return {
    ...p,
    startedOn: p.startedOn ?? p.activeSince ?? p.phaseStart,
    lastReviewOn: p.lastReviewOn ?? null,
  };
}
