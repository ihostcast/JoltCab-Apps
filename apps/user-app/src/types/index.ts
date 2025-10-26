// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  avatar?: string;
  rating?: number;
  totalTrips?: number;
  walletBalance?: number;
}

// Trip Types
export interface Trip {
  id: string;
  userId: string;
  providerId?: string;
  status: 'requested' | 'accepted' | 'arrived' | 'started' | 'completed' | 'cancelled';
  pickupLocation: Location;
  dropoffLocation: Location;
  pickupAddress: string;
  dropoffAddress: string;
  estimatedFare: number;
  actualFare?: number;
  distance: number;
  duration: number;
  paymentMethod: 'card' | 'wallet' | 'cash';
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  provider?: Provider;
  rating?: number;
  review?: string;
}

// Provider Types
export interface Provider {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  rating: number;
  totalTrips: number;
  vehicle: Vehicle;
  currentLocation?: Location;
}

// Vehicle Types
export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string;
  licensePlate: string;
  type: 'economy' | 'comfort' | 'premium';
}

// Location Types
export interface Location {
  latitude: number;
  longitude: number;
}

export interface LocationWithAddress extends Location {
  address: string;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Notification Types
export interface Notification {
  id: string;
  title: string;
  body: string;
  data?: any;
  createdAt: string;
  read: boolean;
}

// Payment Types
export interface PaymentMethod {
  id: string;
  type: 'card' | 'wallet';
  last4?: string;
  brand?: string;
  isDefault: boolean;
}

// Wallet Types
export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  createdAt: string;
  balance: number;
}