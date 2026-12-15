/** Todos los textos de la interfaz, en un solo sitio, para poder traducir más adelante. */
export const es = {
  appName: 'Habitizer',
  tagline: 'Un hábito nuevo cada vez, tan pequeño que no puedas fallar.',

  onboarding: {
    chooseTitle: '¿Qué quieres mejorar?',
    anchorTitle: '¿Qué haces cada mañana sin falta?',
    anchorHelp: 'Tu nuevo hábito irá justo después. Así no dependes de acordarte.',
    start: 'Empezar',
    completedTag: 'Completado',
    back: 'Atrás',
    firstWin: 'Hazlo ahora, una vez, para empezar con una victoria.',
  },

  today: {
    after: 'Después de',
    phaseDay: (day: number, phase: number, total: number) =>
      `Día ${day} · paso ${phase} de ${total}`,
    why: 'Por qué funciona',
    done: 'Hecho',
    minimum: 'Versión mínima',
    skip: 'Hoy no',
    minimumLabel: 'Versión mínima:',
    doneToday: 'Hecho por hoy. Vuelve mañana.',
    minimumToday: 'Versión mínima cumplida: también cuenta.',
    skippedToday: 'Sin problema. Mañana retomamos.',
    unlocked: (habit: string) => `Mañana empieza un paso nuevo: ${habit}`,
    minimumOnlyNote: 'Estos días basta con la versión mínima.',
  },

  diagnosis: {
    title: 'Han pasado unos días. ¿Qué ha ocurrido?',
    help: 'No hay respuesta mala. Con esto ajustamos el viaje.',
    forgot: 'No me acordé',
    forgotHint: 'Probemos otra ancla.',
    hard: 'Me costó',
    hardHint: 'Lo dejamos en la versión mínima.',
    unmotivated: 'No me apetece',
    unmotivatedHint: 'Pausamos el viaje, sin penalización.',
  },

  review: {
    title: 'Revisión de la semana',
    summary: (n: number) => `${n} de 7 días`,
    full: 'Semana completa.',
    good: 'Buen ritmo.',
    some: 'Cada día cuenta, también con la versión mínima.',
    few: 'Una semana difícil también es información útil.',
    question: '¿Qué te costó más?',
    fine: 'Nada, va bien',
    fineHint: 'Seguimos igual.',
    forgot: 'Acordarme',
    forgotHint: 'Probamos otra ancla.',
    hard: 'Era demasiado',
    hardHint: 'Lo dejamos en la versión mínima.',
    anchorTitle: '¿Después de qué lo harás ahora?',
    anchorKeep: 'Mantener la actual',
    chainStart: 'Tu cadena empieza después de',
    dayLabels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  },

  progress: {
    open: 'Progreso',
    title: 'Tu progreso',
    chainTitle: 'Tu cadena',
    locked: (n: number) => `Paso ${n} · por desbloquear`,
    calendarTitle: 'Últimas semanas',
    legendDone: 'Hecho',
    legendMinimum: 'Versión mínima',
    thisWeek: (n: number) => (n === 1 ? '1 día esta semana' : `${n} días esta semana`),
    total: (n: number) => (n === 1 ? '1 día cumplido en total' : `${n} días cumplidos en total`),
    empty: 'Aún no hay días registrados. El primero es el que más cuenta.',
    completedTitle: 'Viajes completados',
    dayState: { done: 'hecho', minimum: 'versión mínima', none: 'sin registrar', before: '', future: '' },
    close: 'Cerrar',
  },

  reminder: {
    title: 'Recordatorio diario',
    offer: '¿Quieres un recordatorio diario?',
    help: 'Se añade a tu calendario y suena a la hora que elijas, aunque la app esté cerrada.',
    timeLabel: 'Hora',
    add: 'Añadir a mi calendario',
    later: 'Ahora no',
    created: (t: string) => `Recordatorio creado a las ${t}.`,
    changeNote: 'Si cambias la hora, borra antes el evento anterior de tu calendario.',
    existing: (t: string) =>
      `Ya tienes uno a las ${t}. Si añades otro, borra antes el anterior de tu calendario.`,
    eventTitle: 'Habitizer: tu hábito de hoy',
    eventDescription: 'Abre Habitizer y haz el paso de hoy.',
  },

  paused: {
    title: 'Viaje en pausa',
    body: 'Tu progreso está guardado. Retómalo cuando quieras.',
    resume: 'Retomar',
  },

  completed: {
    title: 'Viaje completado',
    next: 'Elegir otro viaje',
  },

  data: {
    title: 'Tus datos',
    help: 'Todo se guarda solo en este dispositivo. Exporta una copia cuando quieras.',
    export: 'Exportar',
    import: 'Importar',
    importError: 'No he podido leer ese archivo.',
    reset: 'Borrar todo',
    resetConfirm: '¿Seguro? Se borrará todo tu progreso.',
    close: 'Cerrar',
    open: 'Ajustes',
  },
};
