import { create } from 'zustand';
import { api } from '../lib/api';
import type { User } from '../lib/types';

interface AuthState {
  user: User | null;
  initializing: boolean;
  setUser: (u: User | null) => void;
  fetchMe: () => Promise<void>;
  logout: () => Promise<void>;
}

// Auth state lives in memory; the source of truth is the httpOnly cookie on the API.
// On app load we call /auth/me to hydrate (and the axios interceptor refreshes silently).
export const useAuth = create<AuthState>((set) => ({
  user: null,
  initializing: true,
  setUser: (user) => set({ user }),
  fetchMe: async () => {
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, initializing: false });
    } catch {
      set({ user: null, initializing: false });
    }
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ user: null });
    }
  },
}));
