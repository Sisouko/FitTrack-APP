import { create } from 'zustand';

export const useStepsStore = create(set => ({
  steps: 0,
  dailyGoal: 10000,
  setSteps: (steps) => set({ steps }),
  setDailyGoal: (goal) => set({ dailyGoal: goal }),
}));