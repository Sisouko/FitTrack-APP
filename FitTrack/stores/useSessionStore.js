import { create } from 'zustand';

export const useSessionStore = create(set => ({
  isRunning: false,
  isPaused: false,
  distance: 0,          // meters
  duration: 0,          // seconds
  speed: 0,             // km/h
  coords: [],           // array of {lat, lon}
  startTime: null,

  startSession: () => set({ isRunning: true, isPaused: false, startTime: Date.now(), distance: 0, duration: 0, coords: [] }),
  pauseSession: () => set({ isPaused: true }),
  resumeSession: () => set({ isPaused: false }),
  stopSession: () => set({ isRunning: false, isPaused: false }),
  addCoord: (lat, lon) => set(state => ({ coords: [...state.coords, { lat, lon }] })),
  setDistance: (d) => set({ distance: d }),
  setSpeed: (s) => set({ speed: s }),
  setDuration: (d) => set({ duration: d }),
}));