import { es } from '../i18n/es';

interface Props {
  /** Anclas disponibles (la actual se excluye de la lista). */
  anchors: string[];
  current: string;
  onPick: (anchor: string) => void;
  onKeep: () => void;
}

/** Elegir una ancla nueva para la cadena, o mantener la actual. */
export function AnchorPicker({ anchors, current, onPick, onKeep }: Props) {
  return (
    <section class="screen">
      <h1>{es.review.anchorTitle}</h1>
      <div class="stack">
        {anchors
          .filter((a) => a !== current)
          .map((a) => (
            <button key={a} class="card choice" onClick={() => onPick(a)}>
              {a}
            </button>
          ))}
        <button class="link" onClick={onKeep}>
          {es.review.anchorKeep}
        </button>
      </div>
    </section>
  );
}
