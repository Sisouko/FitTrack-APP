import { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useProfileStore } from '../../stores/useProfileStore';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function TabLayout() {
  const loadFromStorage = useProfileStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#111111',
            borderTopColor: '#1E1E1E',
            borderTopWidth: 0.5,
            height: 58,
            paddingBottom: 8,
          },
          tabBarActiveTintColor: '#FFD700',
          tabBarInactiveTintColor: '#555555',
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>🏠</Text>,
          }}
        />
        <Tabs.Screen
          name="session"
          options={{
            title: 'Session',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>▶</Text>,
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: 'History',
            tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>📋</Text>,
          }}
        />
      </Tabs>
    </GestureHandlerRootView>
  );
}