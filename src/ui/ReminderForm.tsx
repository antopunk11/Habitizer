import { useState } from 'preact/hooks';
import { TIME_RE } from '../reminders/ics';
import { es } from '../i18n/es';

interface Props {
  initialTime: string;
  /** Texto del botón principal. */
  onCreate: (time: string) => void;
  onDismiss?: () => void;
}

/** Elegir la hora y añadir el recordatorio diario al calendario. */
export function ReminderForm({ initialTime, onCreate, onDismiss }: Props) {
  const [time, setTime] = useState(initialTime);
  const valid = TIME_RE.test(time);

  return (
    <div class="stack">
      <label class="field">
        <span>{es.reminder.timeLabel}</span>
        <input
          type="time"
          value={time}
          onInput={(e) => setTime((e.target as HTMLInputElement).value)}
        />
      </label>
      <button class="primary" disabled={!valid} onClick={() => onCreate(time)}>
        {es.reminder.add}
      </button>
      {onDismiss && (
        <button class="link" onClick={onDismiss}>
          {es.reminder.later}
        </button>
      )}
    </div>
  );
}
