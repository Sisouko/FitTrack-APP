import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { useProfileStore } from '../stores/useProfileStore';



export function SessionCard({ session, index = 0 }) {
  const deleteSession = useProfileStore(s => s.deleteSession);

  const {
    id,
    date,
    distance = 0,
    duration = 0,
    steps = 0,
    speed = 0,
  } = session;

  const km         = (distance / 1000).toFixed(2);
  const minutes    = Math.floor(duration / 60);
  const seconds    = duration % 60;
  const timeStr    = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const dateStr    = date ? new Date(date).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  }) : '—';
  const avgSpeed   = speed > 0 ? speed.toFixed(1) : '0.0';

  const handleDelete = () => {
    Alert.alert(
      'Delete session',
      'This session will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSession(id),
        },
      ]
    );
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 80)}
      layout={Layout}
      style={styles.card}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>🏃</Text>
          </View>
          <View>
            <Text style={styles.dateText}>{dateStr}</Text>
            <Text style={styles.durationText}>{timeStr} min</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleDelete} hitSlop={8} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Stats grid */}
      <View style={styles.statsRow}>
        <Stat icon="📍" value={`${km} km`} label="Distance" />
        <Stat icon="👟" value={steps.toLocaleString()} label="Steps" />
        <Stat icon="⚡" value={`${avgSpeed} km/h`} label="Avg speed" />
      </View>
    </Animated.View>
  );
}

function Stat({ icon, value, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const GOLD = '#FFD700';
const CARD = '#242424';

const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: GOLD,
  },
  iconText: {
    fontSize: 18,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  durationText: {
    fontSize: 12,
    color: '#888',
    marginTop: 1,
  },
  deleteBtn: {
    padding: 6,
  },
  deleteText: {
    fontSize: 14,
    color: '#555',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 0.5,
    borderTopColor: '#333',
    paddingTop: 12,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
  },
});