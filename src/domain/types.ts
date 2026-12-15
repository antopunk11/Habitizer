/** Fecha local en formato AAAA-MM-DD. */
export type DateKey = string;

export type LogStatus = 'done' | 'minimum' | 'skipped';

/** Una fase de un viaje: un microhábito apilado sobre el anterior. */
export interface Phase {
  id: string;
  /** Acción a realizar (la versión completa del microhábito). */
  habit: string;
  /** Versión mínima que también cuenta como cumplido. */
  minimum: string;
  /** Duración aproximada, para mostrar al usuario. */
  duration: string;
  /** Por qué funciona, en una o dos frases sobrias. */
  why: string;
  /** Días mínimos que se permanece en la fase antes de poder avanzar. */
  minDays: number;
  /** Ventana (en días) sobre la que se evalúa el avance. */
  window: number;
  /** Días cumplidos (hecho o mínimo) necesarios dentro de la ventana. */
  required: number;
}

export interface Journey {
  id: string;
  title: string;
  summary: string;
  /** Anclas sugeridas para la primera fase ("Después de…"). */
  anchors: string[];
  phases: Phase[];
}

export interface JourneyProgress {
  journeyId: string;
  /** Ancla elegida para la primera fase. */
  anchor: string;
  phaseIndex: number;
  /** Primer día de la fase actual. */
  phaseStart: DateKey;
  /** Desde cuándo se cuentan los días sin registrar (se reinicia al volver/reanudar). */
  activeSince: DateKey;
  logs: Record<DateKey, LogStatus>;
  /** Si es true, se propone solo la versión mínima hasta nuevo aviso. */
  minimumOnly: boolean;
  paused: boolean;
  completed: boolean;
  /** Último día en que se mostró el diagnóstico de fallo. */
  lastDiagnosisOn: DateKey | null;
}

export interface AppState {
  version: 1;
  progress: JourneyProgress | null;
}

export type DiagnosisReason = 'forgot' | 'hard' | 'unmotivated';
