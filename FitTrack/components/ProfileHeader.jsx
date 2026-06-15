import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useProfileStore } from '../stores/useProfileStore';

// ─── ProfileHeader ─────────────────────────────────────────────────────────
//
// Displays avatar (photo or initials fallback), name, and cumulative stats.
// Tapping the avatar opens the camera to take a new profile photo.
// ──────────────────────────────────────────────────────────────────────────

export function ProfileHeader() {
  const { photoUri, setPhoto, sessions } = useProfileStore();

  const totalSessions = sessions.length;
  const totalKm = sessions.reduce((sum, s) => sum + (s.distance || 0), 0) / 1000;
  const totalSteps = sessions.reduce((sum, s) => sum + (s.steps || 0), 0);

  const handlePhotoPress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    Alert.alert('Profile photo', 'Choose an option', [
      {
        text: 'Take photo',
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.75,
          });
          if (!result.canceled) {
            setPhoto(result.assets[0].uri);
          }
        },
      },
      {
        text: 'Choose from library',
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.75,
          });
          if (!result.canceled) {
            setPhoto(result.assets[0].uri);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <TouchableOpacity onPress={handlePhotoPress} activeOpacity={0.8} style={styles.avatarWrapper}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarInitials}>ME</Text>
          </View>
        )}
        {/* Camera badge */}
        <View style={styles.cameraBadge}>
          <Text style={styles.cameraBadgeText}>📷</Text>
        </View>
      </TouchableOpacity>

      {/* Name */}
      <Text style={styles.name}>My Profile</Text>
      <Text style={styles.subtitle}>Tap photo to update</Text>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatItem label="Sessions" value={totalSessions} />
        <View style={styles.divider} />
        <StatItem label="Kilometers" value={totalKm.toFixed(1)} />
        <View style={styles.divider} />
        <StatItem label="Total steps" value={totalSteps.toLocaleString()} />
      </View>
    </View>
  );
}

function StatItem({ label, value }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const GOLD = '#FFD700';
const BG   = '#1A1A1A';
const CARD = '#242424';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: CARD,
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: GOLD,
  },
  avatarPlaceholder: {
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 28,
    fontWeight: '700',
    color: GOLD,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: CARD,
    borderRadius: 12,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: GOLD,
  },
  cameraBadgeText: {
    fontSize: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: '#333',
  },
});