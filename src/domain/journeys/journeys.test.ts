import { describe, expect, it } from 'vitest';
import { addDays } from '../dates';
import { advanceIfReady, logDay, startJourney } from '../engine';
import { TIME_RE } from '../../reminders/ics';
import { journeys } from './index';

const D0 = '2026-03-02';

describe('contenido de los viajes', () => {
  it('hay al menos dos viajes con ids únicos', () => {
    expect(journeys.length).toBeGreaterThanOrEqual(2);
    expect(new Set(journeys.map((j) => j.id)).size).toBe(journeys.length);
  });

  describe.each(journeys.map((j) => [j.id, j] as const))('%s', (_id, journey) => {
    it('tiene los datos obligatorios', () => {
      expect(journey.title).not.toBe('');
      expect(journey.summary).not.toBe('');
      expect(journey.completionMessage).not.toBe('');
      expect(journey.anchors.length).toBeGreaterThanOrEqual(2);
      expect(new Set(journey.anchors).size).toBe(journey.anchors.length);
      expect(TIME_RE.test(journey.suggestedTime)).toBe(true);
      expect(journey.phases.length).toBeGreaterThanOrEqual(2);
    });

    it('cada fase es coherente', () => {
      const ids = journey.phases.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const p of journey.phases) {
        expect(p.habit).not.toBe('');
        expect(p.minimum).not.toBe('');
        expect(p.why).not.toBe('');
        expect(p.required).toBeGreaterThanOrEqual(1);
        expect(p.required).toBeLessThanOrEqual(p.window); // si no, nunca se podría avanzar
        expect(p.minDays).toBeGreaterThanOrEqual(1);
      }
    });

    it('con uso perfecto se completa justo al cumplir los días mínimos de todas las fases', () => {
      const total = journey.phases.reduce((n, p) => n + p.minDays, 0);
      let p = startJourney(journey, journey.anchors[0]!, D0);
      for (let i = 0; i < total; i++) {
        expect(p.completed).toBe(false);
        const day = addDays(D0, i);
        p = advanceIfReady(journey, logDay(p, day, 'done'), day);
      }
      expect(p.completed).toBe(true);
    });

    it('con solo la versión mínima también se completa', () => {
      const total = journey.phases.reduce((n, p) => n + p.minDays, 0);
      let p = startJourney(journey, journey.anchors[0]!, D0);
      for (let i = 0; i < total; i++) {
        const day = addDays(D0, i);
        p = advanceIfReady(journey, logDay(p, day, 'minimum'), day);
      }
      expect(p.completed).toBe(true);
    });
  });
});
