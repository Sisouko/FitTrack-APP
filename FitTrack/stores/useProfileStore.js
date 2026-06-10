import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useProfileStore = create(set => ({
  sessions: [],
  photoUri: null,

  loadFromStorage: async () => {
    const sessions = JSON.parse(await AsyncStorage.getItem('sessions') || '[]');
    const photoUri = await AsyncStorage.getItem('photoUri');
    set({ sessions, photoUri });
  },

  addSession: async (session) => {
    set(state => {
      const updated = [session, ...state.sessions];
      AsyncStorage.setItem('sessions', JSON.stringify(updated));
      return { sessions: updated };
    });
  },

  deleteSession: async (id) => {
    set(state => {
      const updated = state.sessions.filter(s => s.id !== id);
      AsyncStorage.setItem('sessions', JSON.stringify(updated));
      return { sessions: updated };
    });
  },

  setPhoto: async (uri) => {
    await AsyncStorage.setItem('photoUri', uri);
    set({ photoUri: uri });
  },
}));