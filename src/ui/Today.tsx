import { diffDays } from '../domain/dates';
import { anchorFor, currentPhase, todayStatus } from '../domain/engine';
import type { DateKey, Journey, JourneyProgress, LogStatus } from '../domain/types';
import { ReminderForm } from './ReminderForm';
import { es } from '../i18n/es';

interface Props {
  journey: Journey;
  progress: JourneyProgress;
  today: DateKey;
  onLog: (status: LogStatus) => void;
  /** Ofrecer el recordatorio diario (solo tras la primera victoria). */
  offerReminder: boolean;
  /** Hora del recordatorio ya creado, si existe. */
  existingReminder: string | null;
  onCreateReminder: (time: string) => void;
  onDismissReminder: () => void;
}

/** Pantalla "Hoy": una sola acción, un solo toque. */
export function Today({
  journey,
  progress,
  today,
  onLog,
  offerReminder,
  existingReminder,
  onCreateReminder,
  onDismissReminder,
}: Props) {
  const phase = currentPhase(journey, progress);
  const status = todayStatus(progress, today);
  const dayInPhase = Math.max(1, diffDays(progress.phaseStart, today) + 1);
  const waiting = diffDays(today, progress.phaseStart) > 0; // fase nueva que empieza mañana

  return (
    <section class="screen">
      <p class="eyebrow">
        {es.today.phaseDay(dayInPhase, progress.phaseIndex + 1, journey.phases.length)}
      </p>
      <p class="muted">
        {es.today.after} {anchorFor(journey, progress).toLowerCase()}
      </p>
      {progress.phaseIndex > 0 && (
        <p class="muted small">
          {es.review.chainStart} {progress.anchor.toLowerCase()}
        </p>
      )}
      <h1>{progress.minimumOnly ? phase.minimum : phase.habit}</h1>
      {progress.minimumOnly && <p class="muted">{es.today.minimumOnlyNote}</p>}

      {status ? (
        <p class="callout" role="status">
          {status === 'done' && es.today.doneToday}
          {status === 'minimum' && es.today.minimumToday}
          {status === 'skipped' && es.today.skippedToday}
          {waiting && (
            <>
              <br />
              {es.today.unlocked(phase.habit.toLowerCase())}
            </>
          )}
        </p>
      ) : (
        <div class="stack">
          {!progress.minimumOnly && (
            <button class="primary big" onClick={() => onLog('done')}>
              {es.today.done}
            </button>
          )}
          <button
            class={progress.minimumOnly ? 'primary big' : 'secondary'}
            onClick={() => onLog('minimum')}
          >
            {es.today.minimum}
            {!progress.minimumOnly && <small> · {phase.minimum.toLowerCase()}</small>}
          </button>
          <button class="link" onClick={() => onLog('skipped')}>
            {es.today.skip}
          </button>
        </div>
      )}

      {offerReminder && status && status !== 'skipped' && (
        <div class="card offer">
          <strong>{es.reminder.offer}</strong>
          <p class="muted small">
            {existingReminder ? es.reminder.existing(existingReminder) : es.reminder.help}
          </p>
          <ReminderForm
            initialTime={journey.suggestedTime}
            onCreate={onCreateReminder}
            onDismiss={onDismissReminder}
          />
        </div>
      )}

      <details class="why">
        <summary>{es.today.why}</summary>
        <p>{phase.why}</p>
      </details>
    </section>
  );
}
