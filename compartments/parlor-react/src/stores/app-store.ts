import { create } from 'zustand';

export type KettleTarget = 'nest' | 'express';

const KETTLE_URLS: Record<KettleTarget, string> = {
  nest: import.meta.env.VITE_KETTLE_URL ?? 'http://localhost:3001',
  express: 'http://localhost:3002',
};

interface AppState {
  kettleTarget: KettleTarget;
  setKettleTarget: (target: KettleTarget) => void;
  getKettleBaseUrl: () => string;
}

export const useAppStore = create<AppState>((set, get) => ({
  kettleTarget: 'nest',
  setKettleTarget: (kettleTarget) => set({ kettleTarget }),
  getKettleBaseUrl: () => KETTLE_URLS[get().kettleTarget],
}));
