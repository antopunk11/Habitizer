import { describe, expect, it } from 'vitest';
import { buildReminderIcs } from './ics';

const base = {
  title: 'Habitizer: tu hábito de hoy',
  description: 'Abre Habitizer.',
  url: 'https://example.org/Habitizer/',
};
// 15 dic 2026, 10:00 hora local
const now = new Date(2026, 11, 15, 10, 0, 0);

const unfold = (ics: string) => ics.replace(/\r\n /g, '');

describe('buildReminderIcs', () => {
  it('crea un evento diario con aviso a la hora exacta', () => {
    const ics = buildReminderIcs({ ...base, time: '18:30', now });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('RRULE:FREQ=DAILY');
    expect(ics).toContain('TRIGGER:PT0M');
    expect(ics).toContain('DTSTART:20261215T183000'); // hoy: aún no ha pasado
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('empieza mañana si la hora de hoy ya pasó', () => {
    const ics = buildReminderIcs({ ...base, time: '07:30', now });
    expect(ics).toContain('DTSTART:20261216T073000');
  });

  it('la hora es local, sin zona ni "Z"', () => {
    const start = buildReminderIcs({ ...base, time: '07:30', now })
      .split('\r\n')
      .find((l) => l.startsWith('DTSTART'));
    expect(start).toBe('DTSTART:20261216T073000');
  });

  it('usa solo saltos de línea CRLF y ninguna línea pasa de 75 bytes', () => {
    const ics = buildReminderIcs({
      ...base,
      time: '07:30',
      now,
      description: 'Un texto bastante largo con acentos y eñes para forzar el plegado de líneas. '.repeat(3),
    });
    expect(ics).not.toMatch(/[^\r]\n/);
    const enc = new TextEncoder();
    for (const line of ics.split('\r\n')) expect(enc.encode(line).length).toBeLessThanOrEqual(75);
  });

  it('escapa comas, puntos y coma y saltos de línea', () => {
    const ics = unfold(buildReminderIcs({ ...base, title: 'Uno, dos; tres', time: '07:30', now }));
    expect(ics).toContain('SUMMARY:Uno\\, dos\; tres');
    expect(ics).toContain('\\n' + base.url);
  });

  it('rechaza horas no válidas', () => {
    expect(() => buildReminderIcs({ ...base, time: '25:00', now })).toThrow();
    expect(() => buildReminderIcs({ ...base, time: '7:5', now })).toThrow();
  });
});
