import { es } from '../i18n/es';
import { buildReminderIcs } from './ics';

/** Genera el .ics del recordatorio diario y lo entrega al navegador (abre el calendario). */
export function downloadReminder(time: string): void {
  const ics = buildReminderIcs({
    time,
    title: es.reminder.eventTitle,
    description: es.reminder.eventDescription,
    url: location.origin + import.meta.env.BASE_URL,
  });
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'habitizer-recordatorio.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
