import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import {
  advanceIfReady,
  applyDiagnosis,
  canAdvance,
  consecutiveMissed,
  logDay,
  needsDiagnosis,
  resume,
  startJourney,
} from './engine';
import { energiaManana } from './journeys/energia-manana';
import type { JourneyProgress } from './types';

const D0 = '2026-03-02';
const day = (n: number) => addDays(D0, n);

function fresh(): JourneyProgress {
  return startJourney(energiaManana, 'Servir el café', D0);
}

describe('avance de fase', () => {
  it('no avanza antes de los días mínimos aunque haya cumplido', () => {
    let p = fresh();
    p = logDay(p, day(0), 'done');
    p = logDay(p, day(1), 'done');
    expect(canAdvance(energiaManana, p, day(1))).toBe(false);
  });

  it('avanza con 3 de 3 días en la fase 1 y la siguiente empieza mañana', () => {
    let p = fresh();
    for (let i = 0; i < 3; i++) p = logDay(p, day(i), 'done');
    const next = advanceIfReady(energiaManana, p, day(2));
    expect(next.phaseIndex).toBe(1);
    expect(next.phaseStart).toBe(day(3));
  });

  it('la versión mínima cuenta igual que la completa', () => {
    let p = fresh();
    p = logDay(p, day(0), 'minimum');
    p = logDay(p, day(1), 'minimum');
    p = logDay(p, day(2), 'minimum');
    expect(canAdvance(energiaManana, p, day(2))).toBe(true);
  });

  it('un día saltado no impide avanzar si se cumple 3 de 4', () => {
    let p = fresh();
    p = logDay(p, day(0), 'done');
    p = logDay(p, day(1), 'skipped');
    p = logDay(p, day(2), 'done');
    p = logDay(p, day(3), 'done');
    expect(canAdvance(energiaManana, p, day(3))).toBe(true);
  });

  it('completa el viaje al cumplir el criterio de la última fase', () => {
    let p: JourneyProgress = { ...fresh(), phaseIndex: 3, phaseStart: D0 };
    for (let i = 0; i < 7; i++) p = logDay(p, day(i), 'done');
    const done = advanceIfReady(energiaManana, p, day(6));
    expect(done.completed).toBe(true);
  });
});

describe('fallos y retorno', () => {
  it('un solo día fallido no activa el diagnóstico', () => {
    const p = fresh();
    expect(consecutiveMissed(p, day(1))).toBe(1);
    expect(needsDiagnosis(p, day(1))).toBe(false);
  });

  it('dos días seguidos sin registro activan el diagnóstico', () => {
    const p = fresh();
    expect(consecutiveMissed(p, day(2))).toBe(2);
    expect(needsDiagnosis(p, day(2))).toBe(true);
  });

  it('el diagnóstico se muestra una sola vez al día', () => {
    const p = applyDiagnosis(fresh(), 'forgot', day(2));
    expect(needsDiagnosis(p, day(2))).toBe(false);
  });

  it('"me costó" deja solo la versión mínima', () => {
    const p = applyDiagnosis(fresh(), 'hard', day(2));
    expect(p.minimumOnly).toBe(true);
    expect(p.paused).toBe(false);
  });

  it('"no me apetece" pausa sin retroceder en la primera fase', () => {
    const p = applyDiagnosis(fresh(), 'unmotivated', day(2));
    expect(p.paused).toBe(true);
    expect(p.phaseIndex).toBe(0);
    expect(resume(p, day(5)).paused).toBe(false);
  });

  it('tras una ausencia larga retrocede una fase, no al principio', () => {
    const p: JourneyProgress = { ...fresh(), phaseIndex: 2, phaseStart: D0 };
    const back = applyDiagnosis(p, 'forgot', day(5));
    expect(consecutiveMissed(p, day(5))).toBe(5);
    expect(back.phaseIndex).toBe(1);
    expect(back.phaseStart).toBe(day(5));
  });

  it('un día registrado corta la cuenta de días fallidos', () => {
    let p = fresh();
    p = logDay(p, day(1), 'done');
    expect(consecutiveMissed(p, day(3))).toBe(1);
  });
});
