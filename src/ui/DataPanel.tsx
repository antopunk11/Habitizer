import { useRef, useState } from 'preact/hooks';
import type { AppState } from '../domain/types';
import { es } from '../i18n/es';
import { exportState, parseState } from '../storage/store';
import { ReminderForm } from './ReminderForm';

interface Props {
  state: AppState;
  suggestedTime: string;
  onImport: (state: AppState) => void;
  onCreateReminder: (time: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export function DataPanel({ state, suggestedTime, onImport, onCreateReminder, onReset, onClose }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);

  const download = () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habitizer.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      onImport(parseState(await file.text()));
      setError(false);
      onClose();
    } catch {
      setError(true);
    }
  };

  return (
    <div class="overlay" role="dialog" aria-modal="true" aria-label={es.data.title}>
      <div class="sheet">
        <h2>{es.reminder.title}</h2>
        {state.settings.reminderTime && (
          <p class="muted small">
            {es.reminder.created(state.settings.reminderTime)} {es.reminder.changeNote}
          </p>
        )}
        <ReminderForm
          initialTime={state.settings.reminderTime ?? suggestedTime}
          onCreate={onCreateReminder}
        />
        <h2>{es.data.title}</h2>
        <p class="muted">{es.data.help}</p>
        <div class="stack">
          <button class="secondary" onClick={download}>
            {es.data.export}
          </button>
          <button class="secondary" onClick={() => fileRef.current?.click()}>
            {es.data.import}
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={onFile} />
          {error && <p class="error">{es.data.importError}</p>}
          <button
            class="link danger"
            onClick={() => {
              if (confirm(es.data.resetConfirm)) {
                onReset();
                onClose();
              }
            }}
          >
            {es.data.reset}
          </button>
        </div>
        <button class="primary" onClick={onClose}>
          {es.data.close}
        </button>
      </div>
    </div>
  );
}
