import { useState } from 'preact/hooks';
import { addDays } from '../domain/dates';
import { weekSummary } from '../domain/engine';
import type { DateKey, Journey, JourneyProgress, ReviewAnswer } from '../domain/types';
import { es } from '../i18n/es';

interface Props {
  journey: Journey;
  progress: JourneyProgress;
  today: DateKey;
  onAnswer: (answer: ReviewAnswer, newAnchor?: string) => void;
}

/** Día de la semana (L..D) de una fecha AAAA-MM-DD, en hora local. */
function dayLabel(key: DateKey): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const dow = new Date(y, m - 1, d, 12).getDay(); // 0 = domingo
  return es.review.dayLabels[(dow + 6) % 7] ?? '';
}

function message(counted: number): string {
  if (counted === 7) return es.review.full;
  if (counted >= 5) return es.review.good;
  if (counted >= 3) return es.review.some;
  return es.review.few;
}

/** Revisión semanal de 30 segundos: resumen sin culpa y una sola pregunta. */
export function Review({ journey, progress, today, onAnswer }: Props) {
  const [choosingAnchor, setChoosingAnchor] = useState(false);
  const { days, counted } = weekSummary(progress, today);

  if (choosingAnchor) {
    return (
      <section class="screen">
        <h1>{es.review.anchorTitle}</h1>
        <div class="stack">
          {journey.anchors
            .filter((a) => a !== progress.anchor)
            .map((a) => (
              <button key={a} class="card choice" onClick={() => onAnswer('forgot', a)}>
                {a}
              </button>
            ))}
          <button class="link" onClick={() => onAnswer('forgot')}>
            {es.review.anchorKeep}
          </button>
        </div>
      </section>
    );
  }

  const options: { answer: ReviewAnswer; label: string; hint: string }[] = [
    { answer: 'fine', label: es.review.fine, hint: es.review.fineHint },
    { answer: 'forgot', label: es.review.forgot, hint: es.review.forgotHint },
    { answer: 'hard', label: es.review.hard, hint: es.review.hardHint },
  ];

  return (
    <section class="screen">
      <p class="eyebrow">{es.review.title}</p>
      <h1>{es.review.summary(counted)}</h1>
      <div class="week" role="img" aria-label={es.review.summary(counted)}>
        {days.map((on, i) => (
          <div class="day" key={i}>
            <span class={`dot${on ? ' on' : ''}`} />
            {dayLabel(addDays(today, i - days.length))}
          </div>
        ))}
      </div>
      <p class="muted">{message(counted)}</p>
      <h2>{es.review.question}</h2>
      <div class="stack">
        {options.map((o) => (
          <button
            key={o.answer}
            class="card choice"
            onClick={() => (o.answer === 'forgot' ? setChoosingAnchor(true) : onAnswer(o.answer))}
          >
            <strong>{o.label}</strong>
            <span class="muted">{o.hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
