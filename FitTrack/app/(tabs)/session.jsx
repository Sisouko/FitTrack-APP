import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Alert,
} from 'react-native';
import { useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
  Easing,
} from 'react-native-reanimated';

import { useSessionStore } from '../../stores/useSessionStore';
import { useProfileStore } from '../../stores/useProfileStore';
import { usePermissions }  from '../../hooks/usePermissions';
import { AnimatedNumber }  from '../../components/AnimatedNumber';

function haversine(lat1, lon1, lat2, lon2) {
  const R    = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const GOLD = '#FFD700';
const BG   = '#111111';
const CARD = '#1E1E1E';

export default function SessionScreen() {
  const router = useRouter();
  const { canUseLocation, requestLocation, openSettings, permissions } = usePermissions();

  const {
    isRunning, isPaused,
    distance, duration, speed,
    startSession, pauseSession, resumeSession, stopSession,
    addCoord, addDistance, setSpeed, setDuration,
    resetSession,
  } = useSessionStore();

  const addSession = useProfileStore(s => s.addSession);

  const locationSubRef = useRef(null);
  const lastCoordRef   = useRef(null);
  const timerRef       = useRef(null);
  const durationRef    = useRef(0);   

  const startBtnScale  = useSharedValue(1);
  const startBtnColor  = useSharedValue(0); 
  const stopBtnOpacity = useSharedValue(0);

  useEffect(() => {
    requestLocation();
    return () => cleanup();
  }, []);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  const cleanup = useCallback(() => {
    locationSubRef.current?.remove();
    locationSubRef.current = null;
    clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startGPS = useCallback(async () => {
    lastCoordRef.current = null;

    locationSubRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        distanceInterval: 5,
        timeInterval: 2000,
      },
      (loc) => {
        const { latitude, longitude, speed: spd } = loc.coords;
        addCoord(latitude, longitude);

        if (lastCoordRef.current) {
          const delta = haversine(
            lastCoordRef.current.latitude,
            lastCoordRef.current.longitude,
            latitude, longitude
          );
          if (delta > 1) addDistance(delta);
        }
        lastCoordRef.current = { latitude, longitude };

        const kmh = spd != null && spd >= 0 ? spd * 3.6 : 0;
        setSpeed(parseFloat(kmh.toFixed(1)));
      }
    );
  }, [addCoord, addDistance, setSpeed]);

  const startTimer = useCallback(() => {
    timerRef.current = setInterval(() => {
      setDuration(durationRef.current + 1);
    }, 1000);
  }, [setDuration]);

  const handleStart = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startBtnScale.value  = withSpring(0.9, {}, () => { startBtnScale.value = withSpring(1); });
    startBtnColor.value  = withTiming(1, { duration: 300 });
    stopBtnOpacity.value = withTiming(1, { duration: 300 });

    startSession();
    await startGPS();
    startTimer();
  };

  const handlePause = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    startBtnColor.value = withTiming(0, { duration: 300 });
    pauseSession();
    locationSubRef.current?.remove();
    locationSubRef.current = null;
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const handleResume = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startBtnColor.value = withTiming(1, { duration: 300 });
    resumeSession();
    await startGPS();
    startTimer();
  };

  const handleStop = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    cleanup();

    const session = {
      id:       Date.now().toString(),
      date:     new Date().toISOString(),
      distance,
      duration: durationRef.current,
      speed,
      steps:    0,   
    };
    addSession(session);
    stopSession();
    resetSession();

    Alert.alert('Session saved! 🎉', `You ran ${(distance / 1000).toFixed(2)} km`, [
      { text: 'View history', onPress: () => router.push('/(tabs)/history') },
      { text: 'OK' },
    ]);
  };

  const startBtnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: startBtnScale.value }],
    backgroundColor: interpolateColor(
      startBtnColor.value, [0, 1], [GOLD, '#FF8C00']
    ),
  }));

  const stopBtnStyle = useAnimatedStyle(() => ({
    opacity: stopBtnOpacity.value,
    transform: [{ scale: stopBtnOpacity.value }],
  }));

  const km      = (distance / 1000).toFixed(2);
  const minutes = Math.floor(duration / 60);
  const secs    = duration % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (permissions.location === 'denied') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionIcon}>📍</Text>
          <Text style={styles.permissionTitle}>Location access needed</Text>
          <Text style={styles.permissionText}>
            Enable location permissions to track your GPS session.
          </Text>
          <TouchableOpacity style={styles.settingsBtn} onPress={openSettings}>
            <Text style={styles.settingsBtnText}>Open Settings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {/* Header */}
        <Text style={styles.title}>
          {!isRunning ? 'Ready to run 🏃' : isPaused ? 'Paused ⏸' : 'Session active 🟢'}
        </Text>

        {/* Stopwatch */}
        <View style={styles.stopwatchCard}>
          <Text style={styles.stopwatchTime}>{timeStr}</Text>
          <Text style={styles.stopwatchLabel}>duration</Text>
        </View>

        {/* Live stats */}
        <View style={styles.statsGrid}>
          <LiveStat icon="📍" value={km}         unit="km"     label="Distance" />
          <LiveStat icon="⚡" value={speed.toFixed(1)} unit="km/h"  label="Speed" />
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          {/* Start / Pause / Resume */}
          <Animated.View style={startBtnStyle}>
            <TouchableOpacity
              style={styles.mainBtn}
              onPress={!isRunning ? handleStart : isPaused ? handleResume : handlePause}
              activeOpacity={0.85}
            >
              <Text style={styles.mainBtnText}>
                {!isRunning ? '▶  Start' : isPaused ? '▶  Resume' : '⏸  Pause'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Stop — only visible during a session */}
          {isRunning && (
            <Animated.View style={stopBtnStyle}>
              <TouchableOpacity style={styles.stopBtn} onPress={handleStop} activeOpacity={0.85}>
                <Text style={styles.stopBtnText}>⏹  Stop</Text>
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

      </View>
    </SafeAreaView>
  );
}

function LiveStat({ icon, value, unit, label }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <AnimatedNumber value={parseFloat(value)} decimals={2} style={styles.statValue} />
      <Text style={styles.statUnit}>{unit}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea:  { flex: 1, backgroundColor: BG },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'space-around' },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  stopwatchCard: {
    backgroundColor: CARD,
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 48,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#2E2E2E',
    width: '100%',
  },
  stopwatchTime:  { fontSize: 64, fontWeight: '800', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  stopwatchLabel: { fontSize: 13, color: '#888', marginTop: 4 },

  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#2E2E2E',
  },
  statIcon:  { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  statUnit:  { fontSize: 11, color: GOLD, fontWeight: '600', marginTop: 1 },
  statLabel: { fontSize: 11, color: '#666', marginTop: 4 },

  
  buttonRow: { gap: 12, width: '100%' },
  mainBtn: {
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    width: '100%',
  },
  mainBtnText: { fontSize: 18, fontWeight: '800', color: '#111111' },
  stopBtn: {
    backgroundColor: '#2A2A2A',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  stopBtnText: { fontSize: 17, fontWeight: '700', color: '#FF4444' },

  permissionContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32,
  },
  permissionIcon:  { fontSize: 56, marginBottom: 16 },
  permissionTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', marginBottom: 10, textAlign: 'center' },
  permissionText:  { fontSize: 15, color: '#888', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  settingsBtn: {
    backgroundColor: GOLD, borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 32,
  },
  settingsBtnText: { fontSize: 16, fontWeight: '700', color: '#111' },
});