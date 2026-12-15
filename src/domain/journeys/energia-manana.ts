import type { Journey } from '../types';

/**
 * Viaje 1: "Energía por la mañana".
 * Cadena de tres microhábitos apilados; cada fase se ancla a la anterior.
 * El contenido vive aquí como datos: el motor (engine.ts) no sabe nada de él.
 */
export const energiaManana: Journey = {
  id: 'energia-manana',
  title: 'Energía por la mañana',
  summary: 'Tres gestos de menos de un minuto, uno cada vez, para arrancar el día con calma.',
  suggestedTime: '07:30',
  completionMessage:
    'Ya tienes la cadena entera. Si quieres, sigue haciéndola cada mañana: ya es tuya.',
  anchors: ['Apagar la alarma', 'Levantarme de la cama', 'Servir el café'],
  phases: [
    {
      id: 'agua',
      habit: 'Beber un vaso de agua',
      minimum: 'Coger el vaso',
      duration: '20 s',
      why: 'Al empezar importa repetir, no el tamaño. Un gesto trivial anclado a algo que ya haces es la forma más fiable de arrancar.',
      minDays: 3,
      window: 4,
      required: 3,
    },
    {
      id: 'luz-movimiento',
      habit: 'Abrir la ventana y hacer 5 estiramientos',
      minimum: 'Abrir la ventana',
      duration: '1 min',
      why: 'Apilar el nuevo gesto sobre uno ya automático evita depender de la motivación del momento.',
      minDays: 5,
      window: 5,
      required: 4,
    },
    {
      id: 'intencion',
      habit: 'Escribir una frase: «Hoy lo importante es…»',
      minimum: 'Pensar la frase sin escribirla',
      duration: '1 min',
      why: 'Decidir de antemano qué es lo importante reduce la parálisis de empezar el día sin rumbo.',
      minDays: 6,
      window: 6,
      required: 4,
    },
    {
      id: 'cadena',
      habit: 'Cadena completa: agua → ventana y estiramientos → frase del día',
      minimum: 'Solo el vaso de agua',
      duration: '3 min',
      why: 'Con los tres eslabones ya encadenados, el objetivo es que la secuencia fluya sola.',
      minDays: 7,
      window: 7,
      required: 5,
    },
  ],
};
