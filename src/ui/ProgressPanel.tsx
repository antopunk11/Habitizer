import type { DateKey, Journey, JourneyProgress } from '../domain/types';
import { journeys } from '../domain/journeys';
import { progressSummary } from '../domain/progress';
import { es } from '../i18n/es';

interface Props {
  journey: Journey;
  progress: JourneyProgress;
  today: DateKey;
  completedJourneys: string[];
  onClose: () => void;
}

const MARK = { done: '✓', current: '●', locked: '○' } as const;

/** Vista de progreso: la cadena, un calendario de 4 semanas y dos cifras. Sin rachas ni culpa. */
export function ProgressPanel({ journey, progress, today, completedJourneys, onClose }: Props) {
  const s = progressSummary(journey, progress, today);
  const done = journeys.filter((j) => completedJourneys.includes(j.id));

  return (
    <div class="overlay" role="dialog" aria-modal="true" aria-label={es.progress.title}>
      <div class="sheet">
        <h2>{es.progress.title}</h2>

        <p class="muted">
          {s.totalCounted === 0
            ? es.progress.empty
            : `${es.progress.thisWeek(s.thisWeekCounted)} · ${es.progress.total(s.totalCounted)}`}
        </p>

        <h3>{es.progress.chainTitle}</h3>
        <ol class="chain">
          {s.steps.map((step) => (
            <li key={step.index} class={`step ${step.state}`}>
              <span class="mark" aria-hidden="true">
                {MARK[step.state]}
              </span>
              <span>
                {step.state === 'locked' ? es.progress.locked(step.index + 1) : step.habit}
              </span>
            </li>
          ))}
        </ol>

        <h3>{es.progress.calendarTitle}</h3>
        <div class="cal" role="grid">
          <div class="cal-head" aria-hidden="true">
            {es.review.dayLabels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
          {s.weeks.map((week, i) => (
            <div class="cal-week" role="row" key={i}>
              {week.map((c) => (
                <span
                  key={c.date}
                  role="gridcell"
                  class={`cell ${c.state}${c.isToday ? ' today' : ''}`}
                  aria-label={`${c.date} ${es.progress.dayState[c.state]}`.trim()}
                  aria-current={c.isToday ? 'date' : undefined}
                >
                  {c.state === 'before' ? '' : c.day}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p class="legend muted small">
          <span class="swatch done" /> {es.progress.legendDone}
          <span class="swatch minimum" /> {es.progress.legendMinimum}
        </p>

        {done.length > 0 && (
          <>
            <h3>{es.progress.completedTitle}</h3>
            <p class="muted">{done.map((j) => j.title).join(' · ')}</p>
          </>
        )}

        <button class="primary" onClick={onClose}>
          {es.progress.close}
        </button>
      </div>
    </div>
  );
}
