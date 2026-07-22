import { create } from 'zustand';
import type { User, Admin } from '../types';
import { authService } from '../services/authService';

interface AuthStore {
  user: User | null;
  admin: Admin | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setAdmin: (admin: Admin | null) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  admin: null,
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
      isAdmin: false,
      isLoading: false,
    }),

  setAdmin: (admin) =>
    set({
      admin,
      isAuthenticated: !!admin,
      isAdmin: !!admin,
      user: null,
      isLoading: false,
    }),

  logout: async () => {
    await authService.logout();
    set({
      user: null,
      admin: null,
      isAuthenticated: false,
      isAdmin: false,
    });
  },

  initialize: () => {
    const user = authService.getCurrentUser();
    const admin = authService.getCurrentAdmin();

    if (admin) {
      set({
        admin,
        isAuthenticated: true,
        isAdmin: true,
        isLoading: false,
      });
    } else if (user) {
      set({
        user,
        isAuthenticated: true,
        isAdmin: false,
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },
}));
