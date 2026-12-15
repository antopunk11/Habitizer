import { useState } from 'preact/hooks';
import type { DiagnosisReason, Journey, JourneyProgress } from '../domain/types';
import { es } from '../i18n/es';
import { AnchorPicker } from './AnchorPicker';

interface DiagnosisProps {
  journey: Journey;
  progress: JourneyProgress;
  onChoose: (reason: DiagnosisReason, newAnchor?: string) => void;
}

export function Diagnosis({ journey, progress, onChoose }: DiagnosisProps) {
  const [choosingAnchor, setChoosingAnchor] = useState(false);

  if (choosingAnchor) {
    return (
      <AnchorPicker
        anchors={journey.anchors}
        current={progress.anchor}
        onPick={(a) => onChoose('forgot', a)}
        onKeep={() => onChoose('forgot')}
      />
    );
  }

  const options: { reason: DiagnosisReason; label: string; hint: string }[] = [
    { reason: 'forgot', label: es.diagnosis.forgot, hint: es.diagnosis.forgotHint },
    { reason: 'hard', label: es.diagnosis.hard, hint: es.diagnosis.hardHint },
    { reason: 'unmotivated', label: es.diagnosis.unmotivated, hint: es.diagnosis.unmotivatedHint },
  ];
  return (
    <section class="screen">
      <h1>{es.diagnosis.title}</h1>
      <p class="muted">{es.diagnosis.help}</p>
      <div class="stack">
        {options.map((o) => (
          <button
            key={o.reason}
            class="card choice"
            onClick={() => (o.reason === 'forgot' ? setChoosingAnchor(true) : onChoose(o.reason))}
          >
            <strong>{o.label}</strong>
            <span class="muted">{o.hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Paused({ onResume }: { onResume: () => void }) {
  return (
    <section class="screen">
      <h1>{es.paused.title}</h1>
      <p class="muted">{es.paused.body}</p>
      <button class="primary big" onClick={onResume}>
        {es.paused.resume}
      </button>
    </section>
  );
}

export function Completed({ journey, onNext }: { journey: Journey; onNext: () => void }) {
  return (
    <section class="screen">
      <h1>{es.completed.title}</h1>
      <p class="muted">{journey.completionMessage}</p>
      <button class="primary big" onClick={onNext}>
        {es.completed.next}
      </button>
    </section>
  );
}
