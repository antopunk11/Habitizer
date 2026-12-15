import { describe, expect, it } from 'vitest';
import { parseState } from './store';

describe('parseState', () => {
  it('completa los campos que faltan en datos guardados por versiones anteriores', () => {
    const old = JSON.stringify({
      version: 1,
      progress: {
        journeyId: 'energia-manana',
        anchor: 'Servir el café',
        phaseIndex: 0,
        phaseStart: '2026-12-15',
        activeSince: '2026-12-15',
        logs: {},
        minimumOnly: false,
        paused: false,
        completed: false,
        lastDiagnosisOn: null,
      },
    });
    const s = parseState(old);
    expect(s.progress?.startedOn).toBe('2026-12-15');
    expect(s.progress?.lastReviewOn).toBeNull();
    expect(s.settings).toEqual({ reminderTime: null, reminderOffered: false });
    expect(s.completedJourneys).toEqual([]);
  });

  it('conserva los viajes completados', () => {
    const raw = JSON.stringify({ version: 1, progress: null, completedJourneys: ['energia-manana'] });
    expect(parseState(raw).completedJourneys).toEqual(['energia-manana']);
  });

  it('conserva los ajustes guardados', () => {
    const raw = JSON.stringify({
      version: 1,
      progress: null,
      settings: { reminderTime: '07:30', reminderOffered: true },
    });
    expect(parseState(raw).settings).toEqual({ reminderTime: '07:30', reminderOffered: true });
  });

  it('rechaza archivos que no son de Habitizer', () => {
    expect(() => parseState('{"foo":1}')).toThrow();
    expect(() => parseState('no es json')).toThrow();
  });
});
