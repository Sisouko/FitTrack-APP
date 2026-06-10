import { useEffect } from 'react';
import { Pedometer } from 'expo-sensors';
import { useStepsStore } from '../stores/useStepsStore';

export function usePedometer() {
  const setSteps = useStepsStore(s => s.setSteps);

  useEffect(() => {
    let subscription;

    Pedometer.isAvailableAsync().then(available => {
      if (!available) return;
      subscription = Pedometer.watchStepCount(result => {
        setSteps(result.steps);       // steps since subscription started
      });
    });

    return () => subscription?.remove(); // ← cleanup on unmount
  }, []);
}