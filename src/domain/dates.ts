import type { DateKey } from './types';

/** Fecha local de hoy como AAAA-MM-DD (no UTC: el día del usuario es el local). */
export function todayKey(now: Date = new Date()): DateKey {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parse(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  // Mediodía local: evita saltos por cambios de hora.
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: DateKey, n: number): DateKey {
  const date = parse(key);
  date.setDate(date.getDate() + n);
  return todayKey(date);
}

/** Días entre a y b (b - a). */
export function diffDays(a: DateKey, b: DateKey): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);
}

/** Día de la semana con el lunes como 0 y el domingo como 6. */
export function weekdayIndex(key: DateKey): number {
  return (parse(key).getDay() + 6) % 7;
}

/** Día del mes (1-31). */
export function dayOfMonth(key: DateKey): number {
  return parse(key).getDate();
}
