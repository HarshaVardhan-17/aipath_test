/**
 * Auth store using Zustand for lightweight state management.
 * Persists token in localStorage; user data in memory.
 */
import { create } from 'zustand';
import { authApi, type UserWithProfile } from '../lib/api';

interface AuthState {
  user: UserWithProfile | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    learning_goal?: string;
    prior_experience?: string;
  }) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  setUser: (user: UserWithProfile) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('aipath_token'),
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('aipath_token'),

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login({ email, password });
      localStorage.setItem('aipath_token', response.access_token);
      set({
        token: response.access_token,
        user: response.user as UserWithProfile,
        isAuthenticated: true,
      });
      // Load full profile
      await get().loadUser();
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const response = await authApi.register(data);
      localStorage.setItem('aipath_token', response.access_token);
      set({
        token: response.access_token,
        user: response.user as UserWithProfile,
        isAuthenticated: true,
      });
      await get().loadUser();
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('aipath_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    const token = localStorage.getItem('aipath_token');
    if (!token) {
      set({ isAuthenticated: false, user: null });
      return;
    }
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true });
    } catch {
      // Token invalid or expired
      localStorage.removeItem('aipath_token');
      set({ user: null, token: null, isAuthenticated: false });
    }
  },

  setUser: (user) => set({ user }),
}));
