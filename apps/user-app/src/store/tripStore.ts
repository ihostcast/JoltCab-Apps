import { create } from 'zustand';
import { Trip, Location, Provider } from '../types';
import apiService from '../services/api';
import socketService from '../services/socket';

interface TripState {
  currentTrip: Trip | null;
  tripHistory: Trip[];
  nearbyProviders: Provider[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  createTrip: (pickupLocation: Location, dropoffLocation: Location, paymentMethod: string) => Promise<void>;
  cancelTrip: (tripId: string, reason?: string) => Promise<void>;
  rateTrip: (tripId: string, rating: number, review?: string) => Promise<void>;
  loadTripHistory: () => Promise<void>;
  loadNearbyProviders: (location: Location) => Promise<void>;
  setCurrentTrip: (trip: Trip | null) => void;
  updateTripStatus: (tripId: string, status: Trip['status']) => void;
  clearError: () => void;
}

export const useTripStore = create<TripState>((set, get) => ({
  currentTrip: null,
  tripHistory: [],
  nearbyProviders: [],
  isLoading: false,
  error: null,

  createTrip: async (pickupLocation: Location, dropoffLocation: Location, paymentMethod: string) => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.createTrip({
        pickupLocation,
        dropoffLocation,
        paymentMethod,
      });

      const trip = response.data;

      // Subscribe to trip updates via socket
      socketService.subscribeToTrip(trip.id);

      set({
        currentTrip: trip,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to create trip',
        isLoading: false,
      });
      throw error;
    }
  },

  cancelTrip: async (tripId: string, reason?: string) => {
    try {
      set({ isLoading: true, error: null });

      await apiService.cancelTrip(tripId, reason);

      // Emit cancel event via socket
      socketService.cancelTrip(tripId, reason);

      // Unsubscribe from trip updates
      socketService.unsubscribeFromTrip(tripId);

      set({
        currentTrip: null,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to cancel trip',
        isLoading: false,
      });
      throw error;
    }
  },

  rateTrip: async (tripId: string, rating: number, review?: string) => {
    try {
      set({ isLoading: true, error: null });

      await apiService.rateTrip(tripId, rating, review);

      // Update trip in history
      const tripHistory = get().tripHistory.map(trip =>
        trip.id === tripId ? { ...trip, rating, review } : trip
      );

      set({
        tripHistory,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to rate trip',
        isLoading: false,
      });
      throw error;
    }
  },

  loadTripHistory: async () => {
    try {
      set({ isLoading: true, error: null });

      const response = await apiService.getTripHistory();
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

  loadNearbyProviders: async (location: Location) => {
    try {
      const response = await apiService.getNearbyProviders(
        location.latitude,
        location.longitude
      );

      const providers = response.data;

      set({ nearbyProviders: providers });
    } catch (error: any) {
      console.error('Failed to load nearby providers:', error);
    }
  },

  setCurrentTrip: (trip: Trip | null) => {
    set({ currentTrip: trip });
  },

  updateTripStatus: (tripId: string, status: Trip['status']) => {
    const currentTrip = get().currentTrip;
    if (currentTrip && currentTrip.id === tripId) {
      set({
        currentTrip: { ...currentTrip, status },
      });
    }
  },

  clearError: () => set({ error: null }),
}));