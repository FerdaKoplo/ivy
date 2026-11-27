import { derived, get, writable } from 'svelte/store';

export type KettleTarget = 'nest' | 'express';

const KETTLE_URLS: Record<KettleTarget, string> = {
  nest: import.meta.env.VITE_KETTLE_URL ?? 'http://localhost:3001',
  express: 'http://localhost:3002',
};

export const kettleTarget = writable<KettleTarget>('nest');

export const kettleBaseUrl = derived(kettleTarget, ($target) => KETTLE_URLS[$target]);

export function setKettleTarget(target: KettleTarget) {
  kettleTarget.set(target);
}

export function getKettleBaseUrl(): string {
  return KETTLE_URLS[get(kettleTarget)];
}
