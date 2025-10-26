import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, STORAGE_KEYS } from '../constants/config';
import { ApiResponse } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // Handle 401 errors (token expired)
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
            if (refreshToken) {
              const response = await axios.post(`${API_CONFIG.BASE_URL}/auth/refresh`, {
                refreshToken,
              });

              const { accessToken } = response.data;
              await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);

              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            await this.logout();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async register(data: any) {
    const response = await this.api.post('/auth/register', data);
    return response.data;
  }

  async logout() {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER_DATA,
    ]);
  }

  // User endpoints
  async getProfile() {
    const response = await this.api.get('/users/profile');
    return response.data;
  }

  async updateProfile(data: any) {
    const response = await this.api.put('/users/profile', data);
    return response.data;
  }

  // Trip endpoints
  async createTrip(data: any) {
    const response = await this.api.post('/trips', data);
    return response.data;
  }

  async getTrip(tripId: string) {
    const response = await this.api.get(`/trips/${tripId}`);
    return response.data;
  }

  async getTripHistory(params?: any) {
    const response = await this.api.get('/trips/history', { params });
    return response.data;
  }

  async cancelTrip(tripId: string, reason?: string) {
    const response = await this.api.post(`/trips/${tripId}/cancel`, { reason });
    return response.data;
  }

  async rateTrip(tripId: string, rating: number, review?: string) {
    const response = await this.api.post(`/trips/${tripId}/rate`, { rating, review });
    return response.data;
  }

  // Provider endpoints
  async getNearbyProviders(latitude: number, longitude: number, radius: number = 10) {
    const response = await this.api.get('/providers/nearby', {
      params: { latitude, longitude, radius },
    });
    return response.data;
  }

  // Payment endpoints
  async getPaymentMethods() {
    const response = await this.api.get('/payments/methods');
    return response.data;
  }

  async addPaymentMethod(data: any) {
    const response = await this.api.post('/payments/methods', data);
    return response.data;
  }

  async removePaymentMethod(methodId: string) {
    const response = await this.api.delete(`/payments/methods/${methodId}`);
    return response.data;
  }

  // Wallet endpoints
  async getWalletBalance() {
    const response = await this.api.get('/wallet/balance');
    return response.data;
  }

  async getWalletTransactions(params?: any) {
    const response = await this.api.get('/wallet/transactions', { params });
    return response.data;
  }

  async topUpWallet(amount: number, paymentMethodId: string) {
    const response = await this.api.post('/wallet/topup', { amount, paymentMethodId });
    return response.data;
  }

  // Geolocation endpoints
  async geocode(address: string) {
    const response = await this.api.get('/geolocation/geocode', {
      params: { address },
    });
    return response.data;
  }

  async reverseGeocode(latitude: number, longitude: number) {
    const response = await this.api.get('/geolocation/reverse-geocode', {
      params: { latitude, longitude },
    });
    return response.data;
  }

  async calculateRoute(origin: any, destination: any) {
    const response = await this.api.post('/geolocation/route', {
      origin,
      destination,
    });
    return response.data;
  }

  async calculateFare(origin: any, destination: any) {
    const response = await this.api.post('/trips/calculate-fare', {
      origin,
      destination,
    });
    return response.data;
  }
}

export default new ApiService();