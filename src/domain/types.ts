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
  /** Hora (HH:MM) sugerida para el recordatorio diario de este viaje. */
  suggestedTime: string;
  /** Mensaje al completar el viaje. */
  completionMessage: string;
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
  /** Día en que empezó el viaje (no cambia). */
  startedOn: DateKey;
  /** Última revisión semanal (o diagnóstico que la sustituyó). */
  lastReviewOn: DateKey | null;
}

/** Ajustes del usuario, independientes del viaje en curso. */
export interface Settings {
  /** Hora (HH:MM) del recordatorio diario añadido al calendario, si lo hay. */
  reminderTime: string | null;
  /** Si ya se le ofreció el recordatorio (para no insistir). */
  reminderOffered: boolean;
}

export interface AppState {
  version: 1;
  progress: JourneyProgress | null;
  settings: Settings;
  /** Viajes ya completados (para marcarlos al elegir el siguiente). */
  completedJourneys: string[];
}

export type DiagnosisReason = 'forgot' | 'hard' | 'unmotivated';

/** Respuesta a "¿qué tal la semana?" en la revisión semanal. */
export type ReviewAnswer = 'fine' | 'forgot' | 'hard';

export interface WeekSummary {
  /** Un valor por día, del más antiguo al más reciente (7 días terminados ayer). */
  days: boolean[];
  /** Días cumplidos (hecho o versión mínima). */
  counted: number;
}
