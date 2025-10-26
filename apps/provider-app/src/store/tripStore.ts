import { create } from 'zustand';
import { Trip } from '../types';
import apiService from '../services/api';
import socketService from '../services/socket';

interface TripState {
  currentTrip: Trip | null;
  tripRequests: Trip[];
  tripHistory: Trip[];
  isOnline: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setOnlineStatus: (status: boolean) => void;
  acceptTrip: (tripId: string) => Promise<void>;
  rejectTrip: (tripId: string, reason?: string) => Promise<void>;
  startTrip: (tripId: string) => Promise<void>;
  completeTrip: (tripId: string) => Promise<void>;
  arrivedAtPickup: (tripId: string) => Promise<void>;
  loadTripHistory: () => Promise<void>;
  setCurrentTrip: (trip: Trip | null) => void;
  addTripRequest: (trip: Trip) => void;
  removeTripRequest: (tripId: string) => void;
  clearError: () => void;
}

export const useTripStore = create<TripState>((set, get) => ({
  currentTrip: null,
  tripRequests: [],
  tripHistory: [],
  isOnline: false,
  isLoading: false,
  error: null,

  setOnlineStatus: (status: boolean) => {
    set({ isOnline: status });
    
    if (status) {
      // Emit online status to backend
      socketService.emit('provider:online');
    } else {
      // Emit offline status to backend
      socketService.emit('provider:offline');
    }
  },

  acceptTrip: async (tripId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.post(`/trips/${tripId}/accept`, {});
      const trip = response.data;

      // Remove from requests and set as current
      set({
        currentTrip: trip,
        tripRequests: get().tripRequests.filter(t => t.id !== tripId),
        isLoading: false,
      });

      // Emit accept event
      socketService.emit('trip:accept', { tripId });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to accept trip',
        isLoading: false,
      });
      throw error;
    }
  },

  rejectTrip: async (tripId: string, reason?: string) => {
    try {
      await apiService.post(`/trips/${tripId}/reject`, { reason });

      // Remove from requests
      set({
        tripRequests: get().tripRequests.filter(t => t.id !== tripId),
      });

      // Emit reject event
      socketService.emit('trip:reject', { tripId, reason });
    } catch (error: any) {
      console.error('Failed to reject trip:', error);
    }
  },

  startTrip: async (tripId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.post(`/trips/${tripId}/start`, {});
      const trip = response.data;

      set({
        currentTrip: trip,
        isLoading: false,
      });

      // Emit start event
      socketService.emit('trip:start', { tripId });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to start trip',
        isLoading: false,
      });
      throw error;
    }
  },

  completeTrip: async (tripId: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.post(`/trips/${tripId}/complete`, {});
      const trip = response.data;

      set({
        currentTrip: null,
        isLoading: false,
      });

      // Emit complete event
      socketService.emit('trip:complete', { tripId });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to complete trip',
        isLoading: false,
      });
      throw error;
    }
  },

  arrivedAtPickup: async (tripId: string) => {
    try {
      await apiService.post(`/trips/${tripId}/arrived`, {});

      // Emit arrived event
      socketService.emit('trip:arrived', { tripId });
    } catch (error: any) {
      console.error('Failed to mark arrival:', error);
    }
  },

  loadTripHistory: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.get('/trips/history');
      const trips = response.data;

      set({
        tripHistory: trips,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to load trip history',
        isLoading: false,
      });
    }
  },

  setCurrentTrip: (trip: Trip | null) => {
    set({ currentTrip: trip });
  },

  addTripRequest: (trip: Trip) => {
    set({
      tripRequests: [...get().tripRequests, trip],
    });
  },

  removeTripRequest: (tripId: string) => {
    set({
      tripRequests: get().tripRequests.filter(t => t.id !== tripId),
    });
  },

  clearError: () => set({ error: null }),
}));