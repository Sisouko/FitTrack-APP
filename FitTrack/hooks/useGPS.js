import { useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { useSessionStore } from '../stores/useSessionStore';

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useGPS() {
  const subscriberRef = useRef(null);
  const lastCoordRef  = useRef(null); 

  const {
    isRunning,
    isPaused,
    addCoord,
    setDistance,
    setSpeed,
  } = useSessionStore();

  
  const startWatching = useCallback(async () => {
    
    if (subscriberRef.current) {
      subscriberRef.current.remove();
      subscriberRef.current = null;
    }

    lastCoordRef.current = null;

    try {
      subscriberRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          distanceInterval: 5,      // update every 5 m moved
          timeInterval: 2000,       // or every 2 s
        },
        (location) => {
          const { latitude, longitude, speed } = location.coords;

          
          addCoord(latitude, longitude);

          
          if (lastCoordRef.current) {
            const delta = haversine(
              lastCoordRef.current.latitude,
              lastCoordRef.current.longitude,
              latitude,
              longitude
            );
            
            if (delta > 1) {
              setDistance(delta);   
            }
          }

          lastCoordRef.current = { latitude, longitude };

          const kmh = speed != null && speed >= 0 ? speed * 3.6 : 0;
          setSpeed(parseFloat(kmh.toFixed(1)));
        }
      );
    } catch (err) {
      console.warn('[useGPS] watchPositionAsync error:', err);
    }
  }, [addCoord, setDistance, setSpeed]);

  const stopWatching = useCallback(() => {
    if (subscriberRef.current) {
      subscriberRef.current.remove();
      subscriberRef.current = null;
    }
    lastCoordRef.current = null;
  }, []);


  useEffect(() => {
    if (isRunning && !isPaused) {
      startWatching();
    } else {
      stopWatching();
    }
    return () => stopWatching();
  }, [isRunning, isPaused]);

  return { startWatching, stopWatching };
}