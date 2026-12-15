import type { Journey } from '../types';

/**
 * Viaje 2: "Cerrar el día".
 * Cadena de tres gestos nocturnos, pensada para llegar a la cama con la cabeza más despejada.
 * Los textos evitan prometer resultados: hablan de lo que ayuda, no de lo que garantiza.
 */
export const cerrarDia: Journey = {
  id: 'cerrar-dia',
  title: 'Cerrar el día',
  summary: 'Tres gestos de un minuto, uno cada vez, para dejar el día resuelto antes de dormir.',
  suggestedTime: '21:30',
  completionMessage:
    'Ya tienes la cadena entera. Si quieres, sigue haciéndola cada noche: ya es tuya.',
  anchors: ['Recoger la cena', 'Lavarme los dientes', 'Dejar el móvil cargando'],
  phases: [
    {
      id: 'preparar-manana',
      habit: 'Dejar preparado lo primero que necesitarás mañana',
      minimum: 'Dejar una sola cosa a la vista',
      duration: '1 min',
      why: 'Decidir esta noche lo que harás al empezar mañana quita una decisión a tu yo de por la mañana, que suele tener menos energía.',
      minDays: 3,
      window: 4,
      required: 3,
    },
    {
      id: 'vaciar-cabeza',
      habit: 'Escribir en una lista lo que tienes pendiente en la cabeza',
      minimum: 'Escribir una sola cosa',
      duration: '1 min',
      why: 'Pasar los pendientes al papel suele ayudar a dejar de darles vueltas: ya no dependes de acordarte.',
      minDays: 5,
      window: 5,
      required: 4,
    },
    {
      id: 'movil-fuera',
      habit: 'Poner el móvil a cargar lejos de la cama',
      minimum: 'Activar el modo «No molestar»',
      duration: '20 s',
      why: 'Si el móvil no está al alcance de la mano, es más fácil no mirarlo justo antes de dormir ni nada más despertar.',
      minDays: 6,
      window: 6,
      required: 4,
    },
    {
      id: 'cadena',
      habit: 'Cadena completa: preparar mañana → vaciar la cabeza → móvil lejos de la cama',
      minimum: 'Solo dejar el móvil cargando lejos de la cama',
      duration: '3 min',
      why: 'Con los tres eslabones encadenados, el objetivo es que la secuencia fluya sola cada noche.',
      minDays: 7,
      window: 7,
      required: 5,
    },
  ],
};
