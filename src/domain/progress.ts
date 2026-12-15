import { addDays, dayOfMonth, weekdayIndex } from './dates';
import type { DateKey, Journey, JourneyProgress } from './types';

/** Semanas (lunes a domingo) que muestra el calendario, contando la actual. */
export const CALENDAR_WEEKS = 4;

/**
 * - done / minimum: día cumplido (completo o con versión mínima).
 * - none: día sin registrar o saltado. Neutro: no se marca como fallo.
 * - before: anterior al inicio del viaje (no cuenta como nada).
 * - future: aún no ha llegado.
 */
export type CellState = 'done' | 'minimum' | 'none' | 'before' | 'future';

export interface CalendarCell {
  date: DateKey;
  day: number;
  state: CellState;
  isToday: boolean;
}

export type StepState = 'done' | 'current' | 'locked';

export interface StepView {
  index: number;
  habit: string;
  state: StepState;
}

export interface ProgressSummary {
  steps: StepView[];
  /**
   * Semanas del calendario (hasta 4), de la más antigua a la actual; cada una de lunes a domingo.
   * Se omiten las semanas enteras anteriores al inicio del viaje.
   */
  weeks: CalendarCell[][];
  /** Días cumplidos desde el inicio del viaje. */
  totalCounted: number;
  /** Días cumplidos en la semana actual (lunes a hoy). */
  thisWeekCounted: number;
}

export function progressSummary(
  journey: Journey,
  p: JourneyProgress,
  today: DateKey,
): ProgressSummary {
  const steps: StepView[] = journey.phases.map((phase, index) => ({
    index,
    habit: phase.habit,
    state: p.completed || index < p.phaseIndex ? 'done' : index === p.phaseIndex ? 'current' : 'locked',
  }));

  const thisMonday = addDays(today, -weekdayIndex(today));
  const weeks: CalendarCell[][] = [];
  let thisWeekCounted = 0;

  for (let w = CALENDAR_WEEKS - 1; w >= 0; w--) {
    const monday = addDays(thisMonday, -7 * w);
    const week: CalendarCell[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(monday, d);
      const status = p.logs[date];
      let state: CellState;
      if (date > today) state = 'future';
      else if (date < p.startedOn) state = 'before';
      else if (status === 'done') state = 'done';
      else if (status === 'minimum') state = 'minimum';
      else state = 'none';

      if (w === 0 && (state === 'done' || state === 'minimum')) thisWeekCounted++;
      week.push({ date, day: dayOfMonth(date), state, isToday: date === today });
    }
    // Una semana entera anterior al viaje no aporta nada: no se muestra.
    if (week.some((c) => c.state !== 'before')) weeks.push(week);
  }

  const totalCounted = Object.values(p.logs).filter((s) => s === 'done' || s === 'minimum').length;
  return { steps, weeks, totalCounted, thisWeekCounted };
}
