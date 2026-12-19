import { create } from 'zustand';
import { storage } from '@/shared/utils/storage';
import { User } from '@/shared/api/apiTypes';

import { queryClient } from '@/shared/api/queryClient';

let removingToken = Promise.resolve();

interface AuthState {
  loginRequired: boolean;
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string) => Promise<void>;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  loginRequired: false,
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  setAuth: async (user, token) => {
    await removingToken;
    await storage.setItem('userToken', token);
    set({ user, token, isAuthenticated: true, isLoading: false, loginRequired: false });
  },
  setUser: (user) => {
    if (get().isAuthenticated) set({ user });
  },
  logout: async () => {
    if (!get().token) return removingToken;
    // Clear memory synchronously so concurrent failures cannot sign out twice.
    set({ user: null, token: null, isAuthenticated: false, isLoading: false, loginRequired: true });
    queryClient.clear();
    removingToken = storage.removeItem('userToken').catch(() => {
      console.error('Could not remove stored session');
    });
    await removingToken;
  },
  loadStoredAuth: async () => {
    try {
      const token = await storage.getItem('userToken');
      if (!token || get().loginRequired || get().isAuthenticated) return;
      set({ token });
      const { authService } = await import('@/features/auth/services/authService');
      const user = await authService.me();
      if (get().token === token) set({ user, isAuthenticated: true });
    } catch {
      // A rejected token is handled by the interceptor. Keep stored credentials on network errors.
      if (!get().isAuthenticated) set({ token: null });
    } finally {
      set({ isLoading: false });
    }
  },
}));
