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
  });

  it('rechaza archivos que no son de Habitizer', () => {
    expect(() => parseState('{"foo":1}')).toThrow();
    expect(() => parseState('no es json')).toThrow();
  });
});
