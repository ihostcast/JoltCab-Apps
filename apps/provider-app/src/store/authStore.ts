import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider, LoginCredentials } from '../types';
import { STORAGE_KEYS } from '../constants/config';
import apiService from '../services/api';
import socketService from '../services/socket';

interface AuthState {
  provider: Provider | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadProvider: () => Promise<void>;
  updateProvider: (provider: Partial<Provider>) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  provider: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (credentials: LoginCredentials) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.login(credentials.email, credentials.password);
      const { user: provider, accessToken, refreshToken } = response.data;

      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(provider));

      await socketService.connect();

      set({
        provider,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Login failed',
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (data: any) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.register(data);
      const { user: provider, accessToken, refreshToken } = response.data;

      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(provider));

      await socketService.connect();

      set({
        provider,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Registration failed',
        isLoading: false,
      });
      throw error;
    }
  },

  logout: async () => {
    try {
      socketService.disconnect();
      await apiService.logout();

      set({
        provider: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        error: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  loadProvider: async () => {
    try {
      const [accessToken, refreshToken, providerData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER_DATA),
      ]);

      if (accessToken && refreshToken && providerData) {
        const provider = JSON.parse(providerData);
        await socketService.connect();

        set({
          provider,
          accessToken,
          refreshToken,
          isAuthenticated: true,
        });
      }
    } catch (error) {
      console.error('Load provider error:', error);
      set({ isAuthenticated: false });
    }
  },

  updateProvider: (providerData: Partial<Provider>) => {
    const currentProvider = get().provider;
    if (currentProvider) {
      const updatedProvider = { ...currentProvider, ...providerData };
      set({ provider: updatedProvider });
      AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedProvider));
    }
  },

  clearError: () => set({ error: null }),
}));