import {useState, useCallback} from 'react';
import {Linking} from 'react-native';
import {Pedometer} from 'expo-sensors';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';

const INITIAL ={
    pedometer: 'idle',
    location: 'idle',
    camera: 'idle',
}

export function usePermissions() {
    const [permissions, setPermissions] = useState(INITIAL);
    const [loading, setLoading] = useState(false);

    const requestAll = useCallback(async () => {
        setLoading(true);
        try {
            const isAvailable = await Pedometer.isAvailableAsync();
            let pedometerStatus = 'unavailable';
            if (isAvailable) {
                const {status} = await Pedometer.requestPermissionsAsync();
                pedometerStatus = status === 'granted' ? 'granted' : 'denied';
            }

            const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
            const { status: camStatus } = await ImagePicker.requestCameraPermissionsAsync();

            const result = {
                pedometer: pedometerStatus,
                location: locStatus === 'granted' ? 'granted' : 'denied',
                camera: camStatus === 'granted' ? 'granted' : 'denied',
            };

            setPermissions(result);
            return result;
        } catch (err) {
            console.warn('[usePermissions] requestAll error:', err);
            return INITIAL;
        } finally {
            setLoading(false);
        }
    }, []);


  const requestLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    const value = status === 'granted' ? 'granted' : 'denied';
    setPermissions(prev => ({ ...prev, location: value }));
    return value;
  }, []);

  
  const requestCamera = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    const value = status === 'granted' ? 'granted' : 'denied';
    setPermissions(prev => ({ ...prev, camera: value }));
    return value;
  }, []);

  const openSettings = useCallback(() => {
    Linking.openSettings();
  }, []);

  const canUsePedometer = permissions.pedometer === 'granted';
  const canUseLocation  = permissions.location  === 'granted';
  const canUseCamera    = permissions.camera    === 'granted';
  const allGranted      = canUsePedometer && canUseLocation && canUseCamera;

  return {
    permissions,
    loading,
    requestAll,
    requestLocation,
    requestCamera,
    openSettings,
    canUsePedometer,
    canUseLocation,
    canUseCamera,
    allGranted,
    }
}