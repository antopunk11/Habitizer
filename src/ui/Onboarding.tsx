import { useState } from 'preact/hooks';
import { journeys } from '../domain/journeys';
import type { Journey } from '../domain/types';
import { es } from '../i18n/es';

interface Props {
  completed: string[];
  onStart: (journey: Journey, anchor: string) => void;
}

export function Onboarding({ completed, onStart }: Props) {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [anchor, setAnchor] = useState<string | null>(null);

  if (!journey) {
    return (
      <section class="screen">
        <h1>{es.onboarding.chooseTitle}</h1>
        <p class="muted">{es.tagline}</p>
        <div class="stack">
          {journeys.map((j) => (
            <button class="card choice" key={j.id} onClick={() => setJourney(j)}>
              <strong>
                {j.title}
                {completed.includes(j.id) && (
                  <span class="tag">{es.onboarding.completedTag}</span>
                )}
              </strong>
              <span class="muted">{j.summary}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const first = journey.phases[0]!;
  return (
    <section class="screen">
      <h1>{es.onboarding.anchorTitle}</h1>
      <p class="muted">{es.onboarding.anchorHelp}</p>
      <div class="stack">
        {journey.anchors.map((a) => (
          <button
            key={a}
            class={`card choice${anchor === a ? ' selected' : ''}`}
            aria-pressed={anchor === a}
            onClick={() => setAnchor(a)}
          >
            {a}
          </button>
        ))}
      </div>
      {anchor && (
        <p class="callout">
          {es.today.after} <strong>{anchor.toLowerCase()}</strong>: {first.habit.toLowerCase()}.{' '}
          {es.onboarding.firstWin}
        </p>
      )}
      <div class="row">
        <button class="secondary" onClick={() => setJourney(null)}>
          {es.onboarding.back}
        </button>
        <button class="primary" disabled={!anchor} onClick={() => anchor && onStart(journey, anchor)}>
          {es.onboarding.start}
        </button>
      </div>
    </section>
  );
}
