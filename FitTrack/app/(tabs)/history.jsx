import { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileHeader } from '../../components/ProfileHeader';
import { SessionCard } from '../../components/SessionCard';
import { useProfileStore } from '../../stores/useProfileStore';

export default function HistoryScreen() {
  const sessions = useProfileStore((s) => s.sessions);
  const loadFromStorage = useProfileStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <SessionCard session={item} index={index} />
        )}
        ListHeaderComponent={
          <>
            <ProfileHeader />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Past sessions</Text>
              <Text style={styles.sessionCount}>
                {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏃</Text>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyText}>
              Start your first session from the Dashboard tab and it will appear here.
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A0A' },
  listContent: { paddingBottom: 40 },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 0.5,
    borderTopColor: '#1E1E1E',
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  sessionCount: { fontSize: 12, color: '#666666' },

  empty: {
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 48,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#666666', textAlign: 'center', lineHeight: 22 },
});