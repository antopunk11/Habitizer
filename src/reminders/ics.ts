import { addDays, todayKey } from '../domain/dates';

export interface ReminderOptions {
  /** Hora local del recordatorio, HH:MM. */
  time: string;
  title: string;
  description: string;
  url: string;
  /** Instante actual (inyectable para los tests). */
  now?: Date;
}

export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const pad = (n: number) => String(n).padStart(2, '0');

const escapeText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545: las líneas no pasan de 75 bytes; las siguientes empiezan con un espacio. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const lines: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    const limit = lines.length === 0 ? 75 : 74; // el espacio inicial ocupa 1
    if (bytes + size > limit) {
      lines.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  lines.push(current);
  return lines.join('\r\n ');
}

const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
  `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

/**
 * Evento diario repetido con aviso a la hora exacta (formato iCalendar, .ics).
 * La hora es "flotante" (sin zona): suena a esa hora local aunque el usuario viaje.
 * Empieza hoy si la hora aún no ha pasado; si ya pasó, mañana.
 */
export function buildReminderIcs(opts: ReminderOptions): string {
  if (!TIME_RE.test(opts.time)) throw new Error(`Hora no válida: ${opts.time}`);
  const now = opts.now ?? new Date();
  const [h, m] = opts.time.split(':').map(Number) as [number, number];
  const passed = now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
  const startDay = passed ? addDays(todayKey(now), 1) : todayKey(now);
  const dtstart = `${startDay.replaceAll('-', '')}T${pad(h)}${pad(m)}00`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Habitizer//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:recordatorio-diario@habitizer',
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${dtstart}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeText(opts.title)}`,
    `DESCRIPTION:${escapeText(`${opts.description}\n${opts.url}`)}`,
    `URL:${opts.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(opts.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
