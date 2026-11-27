import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export type KettleTarget = 'nest' | 'express';

const KETTLE_URLS: Record<KettleTarget, string> = {
  nest: import.meta.env.VITE_KETTLE_URL ?? 'http://localhost:3001',
  express: 'http://localhost:3002',
};

export const useAppStore = defineStore('app', () => {
  const kettleTarget = ref<KettleTarget>('nest');

  const kettleBaseUrl = computed(() => KETTLE_URLS[kettleTarget.value]);

  function setKettleTarget(target: KettleTarget) {
    kettleTarget.value = target;
  }

  return { kettleTarget, kettleBaseUrl, setKettleTarget };
});
