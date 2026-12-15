import { addDays, diffDays } from './dates';
import type {
  DateKey,
  DiagnosisReason,
  Journey,
  JourneyProgress,
  LogStatus,
  Phase,
  ReviewAnswer,
  WeekSummary,
} from './types';

/** Días seguidos sin registro que activan el diagnóstico de fallo. */
export const DIAGNOSIS_AFTER_MISSED = 2;
/** Días seguidos sin registro tras los que se retrocede una fase al volver. */
export const RETREAT_AFTER_MISSED = 4;

/** Cada cuántos días toca la revisión semanal. */
export const REVIEW_EVERY_DAYS = 7;

const isCounted = (s: LogStatus | undefined) => s === 'done' || s === 'minimum';

export function startJourney(journey: Journey, anchor: string, today: DateKey): JourneyProgress {
  return {
    journeyId: journey.id,
    anchor,
    phaseIndex: 0,
    phaseStart: today,
    activeSince: today,
    logs: {},
    minimumOnly: false,
    paused: false,
    completed: false,
    lastDiagnosisOn: null,
    startedOn: today,
    lastReviewOn: null,
  };
}

export function currentPhase(journey: Journey, p: JourneyProgress): Phase {
  const phase = journey.phases[p.phaseIndex];
  if (!phase) throw new Error(`Fase inexistente: ${p.phaseIndex}`);
  return phase;
}

/** Ancla de la fase: la elegida por el usuario o el hábito de la fase anterior. */
export function anchorFor(journey: Journey, p: JourneyProgress): string {
  if (p.phaseIndex === 0) return p.anchor;
  const prev = journey.phases[p.phaseIndex - 1];
  return prev ? prev.habit : p.anchor;
}

/** Registra el día. Una versión mínima cuenta igual que la completa. */
export function logDay(p: JourneyProgress, day: DateKey, status: LogStatus): JourneyProgress {
  return { ...p, logs: { ...p.logs, [day]: status } };
}

/** Días cumplidos dentro de los últimos `window` días de la fase (hasta `today`). */
export function countInWindow(p: JourneyProgress, phase: Phase, today: DateKey): number {
  let count = 0;
  for (let i = 0; i < phase.window; i++) {
    const day = addDays(today, -i);
    if (diffDays(p.phaseStart, day) < 0) break; // antes de empezar la fase
    if (isCounted(p.logs[day])) count++;
  }
  return count;
}

/** ¿Cumple el usuario el criterio para pasar de fase? */
export function canAdvance(journey: Journey, p: JourneyProgress, today: DateKey): boolean {
  if (p.completed || p.paused) return false;
  const phase = currentPhase(journey, p);
  const daysInPhase = diffDays(p.phaseStart, today) + 1;
  return daysInPhase >= phase.minDays && countInWindow(p, phase, today) >= phase.required;
}

/**
 * Avanza de fase si procede. La fase nueva empieza mañana ("mañana desbloqueas…").
 * En la última fase, cumplir el criterio completa el viaje.
 */
export function advanceIfReady(journey: Journey, p: JourneyProgress, today: DateKey): JourneyProgress {
  if (!canAdvance(journey, p, today)) return p;
  if (p.phaseIndex >= journey.phases.length - 1) {
    return { ...p, completed: true };
  }
  return {
    ...p,
    phaseIndex: p.phaseIndex + 1,
    phaseStart: addDays(today, 1),
    minimumOnly: false,
  };
}

/**
 * Días seguidos sin registrar, contados hacia atrás desde ayer.
 * Hoy no cuenta: el día aún no ha terminado.
 */
export function consecutiveMissed(p: JourneyProgress, today: DateKey): number {
  let missed = 0;
  let day = addDays(today, -1);
  while (diffDays(p.activeSince, day) >= 0 && !isCounted(p.logs[day])) {
    missed++;
    day = addDays(day, -1);
  }
  return missed;
}

/** ¿Hay que preguntar qué ha pasado? Una vez al día como máximo. */
export function needsDiagnosis(p: JourneyProgress, today: DateKey): boolean {
  if (p.completed || p.paused) return false;
  return consecutiveMissed(p, today) >= DIAGNOSIS_AFTER_MISSED && p.lastDiagnosisOn !== today;
}

/**
 * Respuesta al diagnóstico:
 * - forgot: se mantiene todo; si el usuario elige otra ancla, se cambia.
 * - hard: solo versión mínima hasta que el usuario la cumpla.
 * - unmotivated: el viaje se pausa, sin penalización.
 * Si la ausencia fue larga, además se retrocede una fase.
 */
export function applyDiagnosis(
  p: JourneyProgress,
  reason: DiagnosisReason,
  today: DateKey,
  newAnchor?: string,
): JourneyProgress {
  const missed = consecutiveMissed(p, today);
  let next: JourneyProgress = { ...p, lastDiagnosisOn: today };
  // Si la revisión semanal tocaba, el diagnóstico la sustituye: no se encadenan dos preguntas.
  if (reviewDue(p, today)) next = { ...next, lastReviewOn: today };

  if (reason === 'hard') next = { ...next, minimumOnly: true };
  if (reason === 'unmotivated') next = { ...next, paused: true };
  if (reason === 'forgot' && newAnchor) next = { ...next, anchor: newAnchor };

  if (missed >= RETREAT_AFTER_MISSED && next.phaseIndex > 0) {
    next = { ...next, phaseIndex: next.phaseIndex - 1, phaseStart: today, minimumOnly: false };
  }
  // Los días ya diagnosticados no se vuelven a contar como fallos.
  return { ...next, activeSince: today };
}

export function resume(p: JourneyProgress, today: DateKey): JourneyProgress {
  return { ...p, paused: false, activeSince: today };
}

export function todayStatus(p: JourneyProgress, today: DateKey): LogStatus | undefined {
  return p.logs[today];
}

/** ¿Toca la revisión semanal? Una vez cada 7 días desde el inicio o la última revisión. */
export function reviewDue(p: JourneyProgress, today: DateKey): boolean {
  if (p.completed || p.paused) return false;
  const base = p.lastReviewOn ?? p.startedOn;
  return diffDays(base, today) >= REVIEW_EVERY_DAYS;
}

/** Los 7 días anteriores a hoy: cuáles se cumplieron (hecho o versión mínima). */
export function weekSummary(p: JourneyProgress, today: DateKey): WeekSummary {
  const days: boolean[] = [];
  for (let i = REVIEW_EVERY_DAYS; i >= 1; i--) {
    days.push(isCounted(p.logs[addDays(today, -i)]));
  }
  return { days, counted: days.filter(Boolean).length };
}

/**
 * Respuesta a la revisión semanal:
 * - fine: no cambia nada.
 * - hard: se deja solo la versión mínima hasta que la cumpla.
 * - forgot: se cambia la ancla de la cadena (si se elige una nueva).
 */
export function applyReview(
  p: JourneyProgress,
  answer: ReviewAnswer,
  today: DateKey,
  newAnchor?: string,
): JourneyProgress {
  let next: JourneyProgress = { ...p, lastReviewOn: today };
  if (answer === 'hard') next = { ...next, minimumOnly: true };
  if (answer === 'forgot' && newAnchor) next = { ...next, anchor: newAnchor };
  return next;
}
