import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  email: string;
  isPro: boolean;
  dailyProcessCount: number;
  lastProcessDate: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setOnboardingComplete: () => void;
  incrementDailyCount: () => void;
  resetDailyCount: () => void;
  logout: () => void;
  loadPersistedAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  hasCompletedOnboarding: false,

  setUser: (user) => {
    set({ user });
    if (user) {
      AsyncStorage.setItem('grainpov_user', JSON.stringify(user));
    } else {
      AsyncStorage.removeItem('grainpov_user');
    }
  },

  setToken: (token) => {
    set({ token });
    if (token) {
      AsyncStorage.setItem('grainpov_token', token);
    } else {
      AsyncStorage.removeItem('grainpov_token');
    }
  },

  setLoading: (isLoading) => set({ isLoading }),

  setOnboardingComplete: () => {
    set({ hasCompletedOnboarding: true });
    AsyncStorage.setItem('grainpov_onboarding', 'true');
  },

  incrementDailyCount: () => {
    const { user } = get();
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    const count = user.lastProcessDate === today ? user.dailyProcessCount + 1 : 1;

    const updatedUser = {
      ...user,
      dailyProcessCount: count,
      lastProcessDate: today,
    };

    set({ user: updatedUser });
    AsyncStorage.setItem('grainpov_user', JSON.stringify(updatedUser));
  },

  resetDailyCount: () => {
    const { user } = get();
    if (!user) return;

    const updatedUser = { ...user, dailyProcessCount: 0 };
    set({ user: updatedUser });
    AsyncStorage.setItem('grainpov_user', JSON.stringify(updatedUser));
  },

  logout: () => {
    set({ user: null, token: null });
    AsyncStorage.multiRemove(['grainpov_user', 'grainpov_token']);
  },

  loadPersistedAuth: async () => {
    try {
      const [userStr, token, onboarding] = await AsyncStorage.multiGet([
        'grainpov_user',
        'grainpov_token',
        'grainpov_onboarding',
      ]);

      const user = userStr[1] ? JSON.parse(userStr[1]) : null;

      // For MVP, create a default local user if none exists
      const defaultUser: User = user || {
        id: 'local_user',
        email: '',
        isPro: false,
        dailyProcessCount: 0,
        lastProcessDate: '',
      };

      set({
        user: defaultUser,
        token: token[1],
        hasCompletedOnboarding: onboarding[1] === 'true',
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },
}));
