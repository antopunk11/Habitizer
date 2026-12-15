import type { Journey } from '../types';
import { energiaManana } from './energia-manana';

export const journeys: Journey[] = [energiaManana];

export function getJourney(id: string): Journey | undefined {
  return journeys.find((j) => j.id === id);
}
