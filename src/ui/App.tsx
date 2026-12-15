import { useEffect, useState } from 'preact/hooks';
import { todayKey } from '../domain/dates';
import {
  advanceIfReady,
  applyDiagnosis,
  applyReview,
  logDay,
  needsDiagnosis,
  resume,
  reviewDue,
  startJourney,
} from '../domain/engine';
import { getJourney } from '../domain/journeys';
import type {
  AppState,
  DiagnosisReason,
  Journey,
  JourneyProgress,
  LogStatus,
  ReviewAnswer,
} from '../domain/types';
import { es } from '../i18n/es';
import { downloadReminder } from '../reminders/download';
import { emptyState, loadState, saveState } from '../storage/store';
import { Completed, Diagnosis, Paused } from './Screens';
import { DataPanel } from './DataPanel';
import { Onboarding } from './Onboarding';
import { ProgressPanel } from './ProgressPanel';
import { Review } from './Review';
import { Today } from './Today';

export function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [showData, setShowData] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [today, setToday] = useState(todayKey());

  // Si la app queda abierta pasada la medianoche, refresca el día al volver a ella.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setToday(todayKey());
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const progress = state.progress;
  const journey = progress ? getJourney(progress.journeyId) : undefined;

  // Guardar en el mismo instante del cambio (no en un efecto): si el usuario cierra
  // la app justo después de pulsar «Hecho», el registro no se pierde.
  const commit = (next: AppState) => {
    saveState(next);
    setState(next);
  };
  const update = (next: JourneyProgress | null) => commit({ ...state, progress: next });
  const updateSettings = (patch: Partial<AppState['settings']>) =>
    commit({ ...state, settings: { ...state.settings, ...patch } });

  const onCreateReminder = (time: string) => {
    downloadReminder(time);
    updateSettings({ reminderTime: time, reminderOffered: true });
  };

  const onStart = (j: Journey, anchor: string) => {
    // Con un recordatorio ya creado a otra hora, se vuelve a ofrecer tras la primera victoria
    // del viaje nuevo (cada viaje tiene su hora natural: mañana, noche…).
    const reminderOffered =
      state.settings.reminderTime !== null && state.settings.reminderTime !== j.suggestedTime
        ? false
        : state.settings.reminderOffered;
    commit({
      ...state,
      progress: startJourney(j, anchor, today),
      settings: { ...state.settings, reminderOffered },
    });
  };

  const onNextJourney = () => {
    if (!progress) return;
    const done = state.completedJourneys.includes(progress.journeyId)
      ? state.completedJourneys
      : [...state.completedJourneys, progress.journeyId];
    commit({ ...state, progress: null, completedJourneys: done });
  };

  const onLog = (status: LogStatus) => {
    if (!progress || !journey) return;
    update(advanceIfReady(journey, logDay(progress, today, status), today));
  };

  const onDiagnosis = (reason: DiagnosisReason, newAnchor?: string) => {
    if (progress) update(applyDiagnosis(progress, reason, today, newAnchor));
  };

  const onReview = (answer: ReviewAnswer, newAnchor?: string) => {
    if (progress) update(applyReview(progress, answer, today, newAnchor));
  };

  let screen;
  if (!progress || !journey) {
    screen = <Onboarding completed={state.completedJourneys} onStart={onStart} />;
  } else if (progress.completed) {
    screen = <Completed journey={journey} onNext={onNextJourney} />;
  } else if (progress.paused) {
    screen = <Paused onResume={() => update(resume(progress, today))} />;
  } else if (needsDiagnosis(progress, today)) {
    screen = <Diagnosis journey={journey} progress={progress} onChoose={onDiagnosis} />;
  } else if (reviewDue(progress, today)) {
    screen = <Review journey={journey} progress={progress} today={today} onAnswer={onReview} />;
  } else {
    screen = (
      <Today
        journey={journey}
        progress={progress}
        today={today}
        onLog={onLog}
        offerReminder={!state.settings.reminderOffered}
        existingReminder={state.settings.reminderTime}
        onCreateReminder={onCreateReminder}
        onDismissReminder={() => updateSettings({ reminderOffered: true })}
      />
    );
  }

  return (
    <main class="app">
      <header class="topbar">
        <span class="brand">{es.appName}</span>
        <div class="actions">
          {progress && journey && (
            <button class="link" onClick={() => setShowProgress(true)}>
              {es.progress.open}
            </button>
          )}
          <button class="link" onClick={() => setShowData(true)}>
            {es.data.open}
          </button>
        </div>
      </header>
      {screen}
      {showProgress && progress && journey && (
        <ProgressPanel
          journey={journey}
          progress={progress}
          today={today}
          completedJourneys={state.completedJourneys}
          onClose={() => setShowProgress(false)}
        />
      )}
      {showData && (
        <DataPanel
          state={state}
          suggestedTime={journey?.suggestedTime ?? '07:30'}
          onImport={commit}
          onCreateReminder={onCreateReminder}
          onReset={() => commit(emptyState())}
          onClose={() => setShowData(false)}
        />
      )}
    </main>
  );
}
