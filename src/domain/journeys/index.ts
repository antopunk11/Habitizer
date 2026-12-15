import type { Journey } from '../types';
import { cerrarDia } from './cerrar-dia';
import { energiaManana } from './energia-manana';

export const journeys: Journey[] = [energiaManana, cerrarDia];

export function getJourney(id: string): Journey | undefined {
  return journeys.find((j) => j.id === id);
}
