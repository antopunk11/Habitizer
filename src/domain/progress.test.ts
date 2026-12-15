import { describe, expect, it } from 'vitest';
import { logDay, startJourney } from './engine';
import { energiaManana } from './journeys/energia-manana';
import { CALENDAR_WEEKS, progressSummary } from './progress';
import type { JourneyProgress } from './types';

// 4 de marzo de 2026 es miércoles; el lunes de esa semana es el 2.
const TODAY = '2026-03-04';

function started(on: string): JourneyProgress {
  return startJourney(energiaManana, 'Servir el café', on);
}

describe('progressSummary', () => {
  it('el calendario son hasta 4 semanas de lunes a domingo que terminan en la actual', () => {
    const s = progressSummary(energiaManana, started('2026-01-01'), TODAY);
    expect(s.weeks).toHaveLength(CALENDAR_WEEKS);
    for (const w of s.weeks) expect(w).toHaveLength(7);
    expect(s.weeks[0]![0]!.date).toBe('2026-02-09'); // lunes, 3 semanas antes del 2 de marzo
    expect(s.weeks[3]![0]!.date).toBe('2026-03-02');
    expect(s.weeks[3]![6]!.date).toBe('2026-03-08');
  });

  it('marca hoy y los días futuros', () => {
    const s = progressSummary(energiaManana, started('2026-01-01'), TODAY);
    const last = s.weeks[3]!;
    expect(last.map((c) => c.isToday)).toEqual([false, false, true, false, false, false, false]);
    expect(last.map((c) => c.state)).toEqual(['none', 'none', 'none', 'future', 'future', 'future', 'future']);
  });

  it('distingue hecho, versión mínima y días sin registrar', () => {
    let p = started('2026-03-02');
    p = logDay(p, '2026-03-02', 'done');
    p = logDay(p, '2026-03-03', 'minimum');
    p = logDay(p, '2026-03-04', 'skipped');
    const states = progressSummary(energiaManana, p, TODAY).weeks.at(-1)!.slice(0, 3).map((c) => c.state);
    expect(states).toEqual(['done', 'minimum', 'none']); // saltar no es un fallo marcado
  });

  it('los días anteriores al inicio del viaje no cuentan como nada', () => {
    const s = progressSummary(energiaManana, started('2026-03-03'), TODAY);
    expect(s.weeks[0]![0]!.state).toBe('before'); // lunes 2, antes de empezar
    expect(s.weeks[0]![1]!.state).toBe('none');
  });

  it('no muestra las semanas enteras anteriores al inicio del viaje', () => {
    expect(progressSummary(energiaManana, started(TODAY), TODAY).weeks).toHaveLength(1);
    expect(progressSummary(energiaManana, started('2026-02-20'), TODAY).weeks).toHaveLength(3);
  });

  it('cuenta los días cumplidos en total y en la semana actual', () => {
    let p = started('2026-02-16');
    p = logDay(p, '2026-02-16', 'done'); // semana anterior
    p = logDay(p, '2026-02-25', 'minimum'); // semana anterior
    p = logDay(p, '2026-03-02', 'done'); // semana actual
    p = logDay(p, '2026-03-03', 'minimum'); // semana actual
    p = logDay(p, '2026-03-04', 'skipped'); // no cuenta
    const s = progressSummary(energiaManana, p, TODAY);
    expect(s.totalCounted).toBe(4);
    expect(s.thisWeekCounted).toBe(2);
  });

  it('los pasos futuros están bloqueados y los pasados hechos', () => {
    const p: JourneyProgress = { ...started('2026-03-02'), phaseIndex: 1 };
    const states = progressSummary(energiaManana, p, TODAY).steps.map((s) => s.state);
    expect(states).toEqual(['done', 'current', 'locked', 'locked']);
  });

  it('un viaje completado muestra todos los pasos hechos', () => {
    const p: JourneyProgress = { ...started('2026-03-02'), phaseIndex: 3, completed: true };
    const states = progressSummary(energiaManana, p, TODAY).steps.map((s) => s.state);
    expect(states).toEqual(['done', 'done', 'done', 'done']);
  });
});
